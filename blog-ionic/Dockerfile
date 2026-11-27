# Imagen Docker de la app Ionic (PWA).
#
# Antes hay que compilarla:
#   npm install
#   npm run build        (genera dist/blog-ionic/browser con el service worker)

FROM nginx:1.29-alpine

# Configuración de nginx: sirve la PWA y reenvía /api a la app JHipster
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Archivos compilados de la app Ionic
COPY dist/blog-ionic/browser /usr/share/nginx/html
