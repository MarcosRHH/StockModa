# StockModa en Kubernetes (Minikube)

Componentes: **frontend** (nginx), **backend** (NestJS), **postgres** (base de datos con volumen persistente).
Las fotos de productos se guardan en **Cloudinary** (servicio externo), así que el clúster no necesita un volumen para ellas.

```bash
# 1) Iniciar el clúster y el ingress
minikube start
minikube addons enable ingress

# 2) Construir las imágenes DENTRO de Minikube (así no hace falta un registro)
eval $(minikube docker-env)                 # PowerShell: minikube docker-env | Invoke-Expression
docker build -t stockmoda-backend:latest ./backend
docker build -t stockmoda-frontend:latest --build-arg VITE_API_URL=http://api.stockmoda.local ./frontend

# 3) Credenciales (reemplazan los valores de ejemplo de 01-config.yaml; no se suben a GitHub)
kubectl apply -f k8s/00-namespace.yaml
kubectl -n stockmoda create secret generic stockmoda-secret \
  --from-literal=JWT_SECRET='un-secreto-largo-y-aleatorio' \
  --from-literal=DB_PASSWORD='una-clave-para-postgres' \
  --from-literal=CLOUDINARY_URL='cloudinary://API_KEY:API_SECRET@CLOUD_NAME'

# 4) Desplegar (quitar el bloque "Secret" de 01-config.yaml si ya creaste el secreto en el paso 3)
kubectl apply -f k8s/
kubectl -n stockmoda get pods               # esperar a que estén Running

# 5) Nombres de dominio locales
echo "$(minikube ip) stockmoda.local api.stockmoda.local" | sudo tee -a /etc/hosts
```

- Aplicación: http://stockmoda.local
- API / Swagger: http://api.stockmoda.local/docs

**Notas**
- El backend corre con **1 réplica** porque el CAPTCHA se guarda en la memoria del proceso: con varias réplicas, el CAPTCHA
  generado por una no lo reconocería otra. Para escalar habría que moverlo a Redis o a la base de datos.
- Postgres usa un volumen `ReadWriteOnce`, por eso también tiene 1 réplica. El frontend corre con 2.
- Si el backend arranca antes que Postgres, reintenta la conexión solo y queda listo en unos segundos.
