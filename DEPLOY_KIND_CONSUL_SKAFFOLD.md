# Deploy MMS APIs on Kind with Consul Service Mesh (Skaffold)

## Prerequisites
- Docker
- kind
- kubectl
- helm
- skaffold

## 1. Create Kind Cluster
Use the provided Kind config:

```bash
kind create cluster --config kind.yaml
kubectl config use-context kind-consul-mesh
```

## 2. Install Consul Service Mesh
```bash
helm repo add hashicorp https://helm.releases.hashicorp.com
helm repo update

helm upgrade --install consul hashicorp/consul \
  --namespace consul \
  --create-namespace \
  -f k8s/consul-values.yaml
```

Wait for Consul pods:

```bash
kubectl get pods -n consul -w
```

## 3. Deploy Application with Skaffold
Build `user-service` and `cars-service` images and deploy all manifests:

```bash
skaffold run -p kind
```

For iterative development:

```bash
skaffold dev -p kind
```

## 4. Verify Deployment
Check application pods and sidecars:

```bash
kubectl get pods -n mms-apis
```

You should see 2/2 ready for app pods (`app + consul-dataplane`).

Check services:

```bash
kubectl get svc -n mms-apis
```

Check Consul mesh resources:

```bash
kubectl get servicedefaults,serviceintentions -n mms-apis
```

Check Gateway and HTTPRoute:

```bash
kubectl get gateway,httproute -n mms-apis
```

## 5. Access Services Locally
Get the gateway service created by Consul:

```bash
kubectl get svc -n mms-apis | grep mms-api-gateway
```

Expose the gateway to your host on `localhost:8080` (works with the provided `kind.yaml` node port mapping):

```bash
kubectl patch svc mms-api-gateway -n mms-apis --type='merge' -p '{"spec":{"ports":[{"name":"http","port":80,"protocol":"TCP","targetPort":80,"nodePort":30080}]}}'
kubectl get svc mms-api-gateway -n mms-apis
```

Now call services through the gateway path routes:

```bash
curl http://localhost:8080/users
curl http://localhost:8080/cars
```

## 6. Test Service-to-Service via Mesh
Create a user:

```bash
curl -X POST http://localhost:8080/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Mesh User","email":"mesh.user@example.com"}'
```
```json
{
  "name": "Mesh User",
  "email": "mesh.user@example.com",
  "_id": "69a04cacd402a870253c58f1",
  "createdAt": "2026-02-26T13:37:48.649Z",
  "updatedAt": "2026-02-26T13:37:48.649Z",
  "__v": 0
}
```

Create a car through gateway (`/cars` route):

```bash
curl -X POST http://localhost:8080/cars \
  -H "Content-Type: application/json" \
  -d '{"brand":"Toyota","model":"Corolla","year":2023,"userId":"USER_ID"}'
```
```json
{"user":{"_id":"69a04cacd402a870253c58f1","name":"Mesh User","email":"mesh.user@example.com","createdAt":"2026-02-26T13:37:48.649Z","updatedAt":"2026-02-26T13:37:48.649Z","__v":0},"cars":[{"_id":"69a04cd77c3eca1f9f035c3f","brand":"Toyota","model":"Corolla","year":2023,"userId":"69a04cacd402a870253c58f1","createdAt":"2026-02-26T13:38:31.952Z","updatedAt":"2026-02-26T13:38:31.952Z","__v":0}]}
```

Fetch user + owner cars through user-service route:

```bash
curl http://localhost:8080/users/<USER_ID>/cars
```

`user-service` reaches `cars-service` through Consul upstream (`localhost:3002` inside pod) configured by:
- `consul.hashicorp.com/connect-service-upstreams: "cars-service:3002"`

## 7. Optional: Consul UI
```bash
kubectl port-forward -n consul svc/consul-ui 8501:443
```
Open: https://localhost:8501

## 8. Cleanup
```bash
skaffold delete -p kind
helm uninstall consul -n consul
kind delete cluster --name consul-mesh
```
