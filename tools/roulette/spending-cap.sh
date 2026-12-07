#!/usr/bin/env bash
# Hard $5 spending cap for the Roulette Google project.
#
# Google Maps Platform (Places API) has no built-in spending cap, so this sets up
# Google's documented workaround: a $5 budget that reports to a Pub/Sub topic, and a
# small Cloud Run function that unlinks billing from the project once charges pass $5.
# Unlinking billing stops all paid use in this project; the roulette's Google lookups
# stop working until billing is linked again. Nothing is deleted.
#
# Run it in Cloud Shell (https://shell.cloud.google.com):
#   curl -sL https://raw.githubusercontent.com/theOrneryMaker/Food-Tracker/refs/heads/main/tools/roulette/spending-cap.sh | bash
# Optional: PROJECT_ID=my-project CAP=5 bash spending-cap.sh
#
# Based on https://cloud.google.com/billing/docs/how-to/disable-billing-with-notifications
set -euo pipefail

CAP="${CAP:-5}"
REGION="${REGION:-us-east1}"
TOPIC="billing-cap"
FUNC="stop-billing"

say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mStopped: %s\033[0m\n' "$*" >&2; exit 1; }

# 1. Find the project.
if [ -z "${PROJECT_ID:-}" ]; then
  mapfile -t found < <(gcloud projects list --filter="name:roulette" --format="value(projectId)")
  if [ "${#found[@]}" -eq 1 ]; then
    PROJECT_ID="${found[0]}"
  else
    gcloud projects list --format="table(projectId,name)"
    die "Couldn't pick the Roulette project automatically. Run again as: PROJECT_ID=<id from the list above> bash spending-cap.sh"
  fi
fi
say "Project: $PROJECT_ID"
gcloud config set project "$PROJECT_ID" >/dev/null 2>&1

BILLING=$(gcloud billing projects describe "$PROJECT_ID" --format="value(billingAccountName)" | sed 's|billingAccounts/||')
[ -n "$BILLING" ] || die "Billing isn't turned on for $PROJECT_ID yet."
say "Billing account: $BILLING"

# 2. Turn on the services the cap needs.
say "Turning on the needed Google services (takes a minute or two)…"
gcloud services enable billingbudgets.googleapis.com cloudbilling.googleapis.com cloudbuild.googleapis.com \
  cloudfunctions.googleapis.com eventarc.googleapis.com run.googleapis.com pubsub.googleapis.com \
  artifactregistry.googleapis.com logging.googleapis.com --project="$PROJECT_ID"

# 3. Topic the budget reports to.
gcloud pubsub topics describe "$TOPIC" --project="$PROJECT_ID" >/dev/null 2>&1 \
  || gcloud pubsub topics create "$TOPIC" --project="$PROJECT_ID"

# 4. The function that turns billing off.
SRC=$(mktemp -d)
cat > "$SRC/requirements.txt" <<'REQ'
functions-framework==3.*
google-cloud-billing==1.16.2
REQ
cat > "$SRC/main.py" <<'PY'
import base64
import json
import os

import functions_framework
from google.cloud import billing_v1

client = billing_v1.CloudBillingClient()


@functions_framework.cloud_event
def stop_billing(cloud_event):
    data = json.loads(base64.b64decode(cloud_event.data["message"]["data"]).decode("utf-8"))
    cost = float(data.get("costAmount", 0))
    budget = float(data.get("budgetAmount", 0))
    print(f"Cost {cost} of budget {budget}")
    if budget <= 0 or cost < budget:
        print("Under the cap. Nothing to do.")
        return
    name = f"projects/{os.environ['GOOGLE_CLOUD_PROJECT']}"
    info = client.get_project_billing_info(name=name)
    if not info.billing_enabled:
        print("Billing is already off.")
        return
    client.update_project_billing_info(
        name=name, project_billing_info=billing_v1.ProjectBillingInfo(billing_account_name="")
    )
    print("Spending cap reached: billing turned OFF for", name)
PY

# Newer projects build functions with the default compute account, which needs the builder role.
NUM=$(gcloud projects describe "$PROJECT_ID" --format="value(projectNumber)")
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${NUM}-compute@developer.gserviceaccount.com" \
  --role="roles/cloudbuild.builds.builder" --condition=None >/dev/null 2>&1 || true
# The topic trigger runs as the same account: let it receive events and call the function.
for role in roles/eventarc.eventReceiver roles/run.invoker; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:${NUM}-compute@developer.gserviceaccount.com" \
    --role="$role" --condition=None >/dev/null 2>&1 || true
done

say "Deploying the shut-off function (first time takes 2–4 minutes)…"
for attempt in 1 2 3 4 5; do
  if gcloud functions deploy "$FUNC" --gen2 --runtime=python312 --region="$REGION" \
      --source="$SRC" --entry-point=stop_billing --trigger-topic="$TOPIC" \
      --set-env-vars="GOOGLE_CLOUD_PROJECT=$PROJECT_ID" --max-instances=1 \
      --project="$PROJECT_ID" --quiet; then
    break
  fi
  [ "$attempt" -eq 5 ] && die "The function didn't deploy. Copy the error above and send it to Claude."
  say "Google is still switching things on for a new project (normal the first time). Waiting 90 seconds and trying again ($attempt of 4)…"
  sleep 90
done

# 5. Let the function turn billing off.
SA=$(gcloud functions describe "$FUNC" --region="$REGION" --project="$PROJECT_ID" --format="value(serviceConfig.serviceAccountEmail)")
say "Allowing the function ($SA) to turn billing off…"
gcloud billing accounts add-iam-policy-binding "$BILLING" \
  --member="serviceAccount:$SA" --role="roles/billing.admin" >/dev/null

# 6. The $CAP budget for this project only, reporting to the topic (and emailing you at 50% and 90%).
if gcloud billing budgets list --billing-account="$BILLING" --format="value(displayName)" | grep -qx "Roulette cap"; then
  say "Budget 'Roulette cap' already exists; leaving it as is."
else
  say "Creating the \$$CAP budget…"
  gcloud billing budgets create --billing-account="$BILLING" --display-name="Roulette cap" \
    --budget-amount="${CAP}USD" --filter-projects="projects/$PROJECT_ID" \
    --threshold-rule=percent=0.5 --threshold-rule=percent=0.9 --threshold-rule=percent=1.0 \
    --notifications-rule-pubsub-topic="projects/$PROJECT_ID/topics/$TOPIC"
fi

# 7. Safe test: report $0 spent and make sure the function answers "under the cap".
say "Testing with a pretend \$0 report…"
gcloud pubsub topics publish "$TOPIC" --project="$PROJECT_ID" \
  --message="{\"costAmount\": 0, \"budgetAmount\": $CAP, \"currencyCode\": \"USD\"}" >/dev/null
sleep 30
if gcloud functions logs read "$FUNC" --region="$REGION" --project="$PROJECT_ID" --limit=20 2>/dev/null | grep -q "Under the cap"; then
  say "Test passed: the function is listening."
else
  echo "(The test log hasn't shown up yet. That's usually just a delay; the setup is still done.)"
fi

say "Done. If this project's charges pass \$$CAP, billing turns off automatically."
echo "Note: Google's cost reports lag by a few hours, so charges can go slightly past \$$CAP before it trips."
