#!/bin/bash
# Carga en Kibana el dashboard y la alerta del trabajo final.
# Lo ejecuta el contenedor "kibana-setup" (docker-compose.elk.yml) una vez que Kibana está listo.
# También se puede correr a mano:  docker compose -f docker-compose.yml -f docker-compose.elk.yml run --rm kibana-setup

KIBANA=${KIBANA_URL:-http://kibana:5601}

# Muestra el resultado de un pedido según el código HTTP que devolvió Kibana
resultado() {
  case "$1" in
    200) echo "   OK" ;;
    409) echo "   Ya existía, no se cambia" ;;
    *) echo "   ERROR (código $1)" ;;
  esac
}

echo "1) Importando data view, visualizaciones y dashboard (dashboard.ndjson)..."
# overwrite=true: si ya existen, los reemplaza (así se puede correr varias veces)
codigo=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$KIBANA/api/saved_objects/_import?overwrite=true" \
  -H 'kbn-xsrf: true' --form file=@/setup/dashboard.ndjson)
resultado "$codigo"

echo "2) Creando el conector 'Server log' (la alerta escribe un mensaje en el log de Kibana)..."
# El id es fijo (Kibana exige formato UUID). Si ya existe, Kibana responde 409 (conflicto) y no pasa nada
codigo=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$KIBANA/api/actions/connector/5b0e1f3a-7c2d-4e8a-9f61-b10c0a000001" \
  -H 'kbn-xsrf: true' -H 'Content-Type: application/json' -d @/setup/conector.json)
resultado "$codigo"

echo "3) Creando la alerta de logins fallidos..."
codigo=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$KIBANA/api/alerting/rule/5b0e1f3a-7c2d-4e8a-9f61-b10c0a000002" \
  -H 'kbn-xsrf: true' -H 'Content-Type: application/json' -d @/setup/alerta-logins-fallidos.json)
resultado "$codigo"

echo "Listo: abrir http://localhost:5601/app/dashboards#/view/blog-dashboard"
