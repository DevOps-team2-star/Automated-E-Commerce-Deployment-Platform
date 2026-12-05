# 11 — Visual Diagrams

Each diagram exists as Mermaid source (`.mmd`, editable), SVG and PNG. Regenerate with `mmdc -i file.mmd -o file.svg`. All diagrams show only what exists in the repository; the AWS diagram is the **designed** target, verified on an emulator only.

| File | Title | Beginner reading | Implementation |
|---|---|---|---|
| `architecture/01_context` | Project context | Developers push code, Jenkins ships it, the shop runs, monitoring watches | `jenkins/Jenkinsfile`, `k8s/`, `monitoring/` |
| `architecture/02_runtime_components` | Containers and service communication (with ports) | Every request enters through Nginx; services call each other by name | `nginx/default.conf`, `k8s/base/configmap.yaml`, `app/*/app.py` |
| `architecture/03_aws_target` | AWS network and ports (target design) | Internet → load balancer → servers → private database | `terraform/modules/*` |
| `workflows/04_cicd_pipeline` | CI/CD pipeline with failure paths | Seven checkpoints; failure after deploy means automatic undo | `jenkins/Jenkinsfile:27-145` |
| `workflows/05_rollback_layers` | Error handling and recovery | Five safety nets, each catching what the previous misses | `k8s/base/web.yaml`, `jenkins/scripts/` |
| `workflows/06_infra_flow` | Build-and-deploy flow for AWS | Create machines, configure them, deploy the app, destroy at night | `jenkins/Jenkinsfile.infra`, `jenkins/casc/jobs.yaml` |
| `workflows/07_hpa_loop` | Autoscaling loop | Busy → more pods; quiet for 2 minutes → fewer pods | `k8s/base/hpa.yaml` |
| `workflows/12_ansible_plays` | Ansible plays in order | Empty servers → configured cluster → app deploy | `ansible/site.yml`, `ansible/roles/*` |
| `team/11_team_handoffs` | What each team responsibility hands to the next | Docker → CI/CD → Kubernetes; Terraform → Ansible → Kubernetes | team assignments + `jenkins/Jenkinsfile` |
| `data_flows/08_checkout_sequence` | Checkout sequence (frontend → backend → DB) | Basket in browser; payment charges each line and records it | `app/web/app.py:335-379`, `app/payment/app.py:63-108` |
| `data_flows/09_erd` | Database entities | One product has many orders | `app/db/init.sql` |
| `data_flows/10_metrics_flow` | Metrics / data lifecycle of monitoring data | Services report numbers; Prometheus stores 2 days; three readers | `monitoring/` |

Arrow-by-arrow explanations are in `03_ARCHITECTURE_AND_DATA_FLOWS.md`. The presentation redraws diagrams 02, 03, 04 and 05 as editable PowerPoint shapes.


**Interactive version:** `../VISUAL_GUIDE.html` (Egyptian Arabic, RTL): clickable metro map, request stepper, pipeline failure simulator, rolling update/rollback stepper, HPA calculator, Terraform→Ansible with idempotency demo, team map, reality table, quiz. Self-contained; open it in any browser.
