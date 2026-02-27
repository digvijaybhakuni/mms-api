# Consul Service Mesh Installation on Kind Cluster

This guide provides step-by-step instructions for installing HashiCorp Consul service mesh in a Kubernetes kind (Kubernetes IN Docker) cluster.

## Prerequisites

- kind cluster running
- kubectl configured and connected to the cluster
- Helm 3.x installed

## Verify Prerequisites

Check that your kind cluster is running:

```bash
kubectl cluster-info
```

Verify Helm is installed:

```bash
helm version --short
```

## Installation Steps

### 1. Add HashiCorp Helm Repository

```bash
helm repo add hashicorp https://helm.releases.hashicorp.com
```

### 2. Update Helm Repositories

```bash
helm repo update
```

### 3. Create Consul Namespace

```bash
kubectl create namespace consul
```

### 4. Install Consul with Service Mesh

Install Consul using Helm with the following configuration:

```bash
helm install consul hashicorp/consul \
  --namespace consul \
  --set global.name=consul \
  --set connectInject.enabled=true \
  --set ui.enabled=true \
  --set ui.service.type=NodePort \
  --set server.replicas=1 \
  --set server.bootstrapExpect=1 \
  --set global.tls.enabled=true \
  --set global.tls.enableAutoEncrypt=true
```

**Configuration Details:**
- `connectInject.enabled=true` - Enables automatic sidecar injection for service mesh
- `ui.enabled=true` - Enables the Consul web UI
- `ui.service.type=NodePort` - Exposes UI via NodePort for local access
- `server.replicas=1` - Single server instance (suitable for development)
- `global.tls.enabled=true` - Enables TLS encryption
- `global.tls.enableAutoEncrypt=true` - Automatically encrypts communication

### 5. Wait for Pods to be Ready

```bash
kubectl wait --for=condition=ready pod -l app=consul -n consul --timeout=120s
```

### 6. Verify Installation

Check pod status:

```bash
kubectl get pods -n consul
```

Expected output:
```
NAME                                           READY   STATUS    RESTARTS   AGE
consul-connect-injector-xxxxx-xxxxx            1/1     Running   0          Xm
consul-server-0                                1/1     Running   0          Xm
consul-webhook-cert-manager-xxxxx-xxxxx        1/1     Running   0          Xm
```

Check services:

```bash
kubectl get svc -n consul
```

## Accessing Consul UI

Port-forward the Consul UI service to your local machine:

```bash
kubectl port-forward svc/consul-ui -n consul 8501:443
```

Then open your browser and navigate to:
```
https://localhost:8501
```

**Note:** You may need to accept the self-signed certificate warning in your browser.

## Using Service Mesh with Applications

To enable service mesh for your applications, add the following annotation to your Kubernetes deployment or pod specification:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  template:
    metadata:
      annotations:
        consul.hashicorp.com/connect-inject: "true"
    spec:
      containers:
      - name: my-app
        image: my-app:latest
        ports:
        - containerPort: 8080
```

When you deploy this application, Consul will automatically:
1. Inject an Envoy sidecar proxy
2. Register the service with Consul
3. Enable secure mTLS communication with other mesh services

## Service-to-Service Communication

Once services are in the mesh, they can communicate securely using service names:

```yaml
# Example: App A calling App B
# In App A's deployment, add upstream annotation:
annotations:
  consul.hashicorp.com/connect-inject: "true"
  consul.hashicorp.com/connect-service-upstreams: "app-b:8080"
```

App A can now reach App B at `localhost:8080` via the encrypted service mesh.

## Common Commands

### Check Consul Members
```bash
kubectl exec -n consul consul-server-0 -- consul members
```

### View Consul Logs
```bash
kubectl logs -n consul consul-server-0
```

### Check Service Mesh Status
```bash
kubectl get pods -n consul -l component=connect-injector
```

## Uninstalling Consul

To remove Consul from your cluster:

```bash
helm uninstall consul --namespace consul
kubectl delete namespace consul
```

## Troubleshooting

### Pods Not Starting
Check pod events:
```bash
kubectl describe pod <pod-name> -n consul
```

### Service Mesh Injection Not Working
Verify the connect-injector is running:
```bash
kubectl get pods -n consul -l component=connect-injector
```

Check webhook configuration:
```bash
kubectl get mutatingwebhookconfiguration
```

### TLS Certificate Issues
If experiencing certificate issues, check the cert-manager pod:
```bash
kubectl logs -n consul -l app=consul,component=webhook-cert-manager
```

## Additional Resources

- [Consul on Kubernetes Documentation](https://www.consul.io/docs/platform/k8s)
- [Consul Service Mesh Architecture](https://www.consul.io/docs/connect)
- [Consul Helm Chart Configuration](https://www.consul.io/docs/k8s/helm)

## Notes

- This configuration is optimized for local development with kind
- For production deployments, consider:
  - Multiple server replicas (3 or 5 for HA)
  - Resource limits and requests
  - Persistent storage for server data
  - ACL system for authentication and authorization
  - External ingress configuration
