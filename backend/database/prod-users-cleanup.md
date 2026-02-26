**Vérifier les utilisateurs enregistrés**

```sql
 docker exec cookly-prod-postgres-1 psql -U cookly_admin -d cookly_admin -c  "SELECT user_id, email, pseudonyme, email_verified FROM users;"
```

**Supprimer tout les utilisateurs hors seed initial**

```sql
docker exec cookly-prod-postgres-1 psql -U cookly_admin -d cookly_admin -c "DELETE FROM user_preferences WHERE user_id IN (SELECT user_id FROM users WHERE email NOT LIKE '%@cookly.fr' AND email NOT LIKE '%@example.com'); DELETE FROM users WHERE email NOT LIKE '%@cookly.fr' AND email NOT LIKE '%@example.com';"
```
