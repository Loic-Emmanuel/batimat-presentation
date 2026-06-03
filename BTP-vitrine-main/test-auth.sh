#!/bin/bash

# Script de test automatisé pour la configuration d'authentification
# Usage: bash test-auth.sh http://192.168.1.101:8097 admin@example.com password123

set -e

# Couleurs pour l'output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Paramètres
BASE_URL="${1:-http://192.168.1.101:8097}"
EMAIL="${2:-admin@example.com}"
PASSWORD="${3:-password123}"
COOKIES_FILE=$(mktemp)
TEMP_DIR=$(mktemp -d)

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}TEST D'AUTHENTIFICATION PRODUCTION${NC}"
echo -e "${BLUE}========================================${NC}"
echo "URL: $BASE_URL"
echo "Email: $EMAIL"
echo "Fichier cookies: $COOKIES_FILE"
echo ""

# Fonction de test
test_endpoint() {
  local name="$1"
  local method="$2"
  local endpoint="$3"
  local expected_code="$4"
  local use_cookies="$5"

  echo -n "Test: $name... "
  
  local cmd="curl -s -X $method \"$BASE_URL$endpoint\""
  
  if [ "$use_cookies" = "true" ]; then
    cmd="$cmd -b $COOKIES_FILE"
  fi
  cmd="$cmd -w '%{http_code}' -o $TEMP_DIR/response.txt"
  
  local actual_code=$(eval "$cmd")
  
  if [ "$actual_code" = "$expected_code" ]; then
    echo -e "${GREEN}✓ ($actual_code)${NC}"
    return 0
  else
    echo -e "${RED}✗ (attendu: $expected_code, reçu: $actual_code)${NC}"
    cat "$TEMP_DIR/response.txt"
    echo ""
    return 1
  fi
}

# TEST 1: Vérifier la route de debug
echo -e "\n${YELLOW}=== TEST 1: ROUTE DE DEBUG ===${NC}"
test_endpoint "Debug cookies" "GET" "/api/debug/cookies" "200" "false"

# Afficher les infos du debug
echo "Réponse:"
cat "$TEMP_DIR/response.txt" | jq . 2>/dev/null || cat "$TEMP_DIR/response.txt"
echo ""

# TEST 2: Login sans credentials (doit échouer)
echo -e "\n${YELLOW}=== TEST 2: LOGIN SANS CREDENTIALS ===${NC}"
curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{}' \
  -w '%{http_code}' \
  -o "$TEMP_DIR/response.txt"
actual=$(cat "$TEMP_DIR/response.txt")
echo "Status: $(echo "$actual" | tail -c 4)"
echo "Message: $(echo "$actual" | jq -r '.message // "N/A"' 2>/dev/null || echo "$actual")"
echo ""

# TEST 3: Login avec mauvais password (doit échouer)
echo -e "\n${YELLOW}=== TEST 3: LOGIN AVEC MAUVAIS PASSWORD ===${NC}"
curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"wrong\",\"remember_me\":false}" \
  -w '%{http_code}' \
  -o "$TEMP_DIR/response.txt"
actual=$(cat "$TEMP_DIR/response.txt")
echo "Status: $(echo "$actual" | tail -c 4)"
echo "Message: $(echo "$actual" | jq -r '.message // "N/A"' 2>/dev/null || echo "$actual")"
echo ""

# TEST 4: Login valide
echo -e "\n${YELLOW}=== TEST 4: LOGIN VALIDE ===${NC}"
echo -n "Login... "
HTTP_CODE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"remember_me\":false}" \
  -c "$COOKIES_FILE" \
  -w '%{http_code}' \
  -o "$TEMP_DIR/response.txt")

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓${NC}"
  # Afficher la réponse
  cat "$TEMP_DIR/response.txt" | jq . 2>/dev/null || cat "$TEMP_DIR/response.txt"
  
  # Vérifier le cookie
  echo -n "Cookie sauvegardé... "
  if grep -q "auth_token" "$COOKIES_FILE"; then
    echo -e "${GREEN}✓${NC}"
    TOKEN=$(grep "auth_token" "$COOKIES_FILE" | awk '{print $7}')
    echo "Token: ${TOKEN:0:30}..."
  else
    echo -e "${RED}✗${NC}"
  fi
else
  echo -e "${RED}✗ (Code: $HTTP_CODE)${NC}"
  cat "$TEMP_DIR/response.txt"
fi
echo ""

# TEST 5: Appel protégé /api/auth/me avec cookie
echo -e "\n${YELLOW}=== TEST 5: APPEL PROTÉGÉ /API/AUTH/ME AVEC COOKIE ===${NC}"
test_endpoint "Auth/me avec cookie" "GET" "/api/auth/me" "200" "true"
cat "$TEMP_DIR/response.txt" | jq . 2>/dev/null || cat "$TEMP_DIR/response.txt"
echo ""

# TEST 6: Appel protégé sans cookie (doit échouer)
echo -e "\n${YELLOW}=== TEST 6: APPEL PROTÉGÉ SANS COOKIE ===${NC}"
test_endpoint "Auth/me sans cookie" "GET" "/api/auth/me" "401" "false"
cat "$TEMP_DIR/response.txt" | jq . 2>/dev/null || cat "$TEMP_DIR/response.txt"
echo ""

# TEST 7: Vérifier les headers de Set-Cookie
echo -e "\n${YELLOW}=== TEST 7: VÉRIFIER LES HEADERS SET-COOKIE ===${NC}"
echo "En faisant un nouveau login pour voir les headers:"
HTTP_HEADERS=$(curl -s -i -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\",\"remember_me\":false}" \
  2>&1 | grep -i "set-cookie" || echo "Pas de Set-Cookie")

if [ ! -z "$HTTP_HEADERS" ]; then
  echo "$HTTP_HEADERS"
  
  # Vérifier les attributs
  if echo "$HTTP_HEADERS" | grep -q "HttpOnly"; then
    echo -e "  ${GREEN}✓${NC} HttpOnly présent"
  else
    echo -e "  ${RED}✗${NC} HttpOnly manquant"
  fi
  
  if echo "$HTTP_HEADERS" | grep -q "SameSite"; then
    echo -e "  ${GREEN}✓${NC} SameSite présent"
  else
    echo -e "  ${RED}✗${NC} SameSite manquant (IMPORTANT!)"
  fi
  
  if echo "$HTTP_HEADERS" | grep -q "Secure"; then
    echo -e "  ${YELLOW}⚠${NC} Secure présent (attention si HTTP!)"
  else
    echo -e "  ${GREEN}✓${NC} Secure absent (correct pour HTTP)"
  fi
else
  echo "Erreur: impossible de vérifier les headers"
fi
echo ""

# TEST 8: Test du refresh (simulation)
echo -e "\n${YELLOW}=== TEST 8: SIMULATION REFRESH PAGE ===${NC}"
echo "Une nouvelle requête sans repasser par le login:"
test_endpoint "Auth/me après refresh" "GET" "/api/auth/me" "200" "true"
cat "$TEMP_DIR/response.txt" | jq . 2>/dev/null || cat "$TEMP_DIR/response.txt"
echo ""

# Résumé
echo -e "\n${BLUE}========================================${NC}"
echo -e "${BLUE}RÉSUMÉ DES TESTS${NC}"
echo -e "${BLUE}========================================${NC}"
echo -e "\n✅ Si tous les tests passent:"
echo "   - Login fonctionne"
echo "   - Cookies sont sauvegardés"
echo "   - Routes protégées sont accessibles avec cookie"
echo "   - Routes protégées retournent 401 sans cookie"
echo "   - Refresh de page maintient la session"
echo ""
echo -e "\n❌ Si des tests échouent:"
echo "   - Vérifier Apache a les headers X-Forwarded-*"
echo "   - Vérifier NODE_ENV=production"
echo "   - Vérifier AUTH_SECRET est correctement configuré"
echo "   - Vérifier les logs Nitro"
echo ""

# Cleanup
rm -rf "$TEMP_DIR"
# Ne pas supprimer les cookies pour pouvoir inspecter manuellement
echo "Fichier cookies gardé: $COOKIES_FILE"
echo "(À supprimer manuellement: rm $COOKIES_FILE)"
