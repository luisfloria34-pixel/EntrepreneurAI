# Auth emails
Paste into Supabase: Authentication, Emails. Needs an own SMTP sender first.

Confirm sign up: `confirm.html`. Subject:

    {{ if eq .Data.lang "de" }}Dein Code für EntrepreneurAI{{ else if eq .Data.lang "fr" }}Ton code pour EntrepreneurAI{{ else if eq .Data.lang "es" }}Tu código para EntrepreneurAI{{ else if eq .Data.lang "pt" }}Seu código do EntrepreneurAI{{ else }}Your code for EntrepreneurAI{{ end }}

Reset password: `reset.html`. Subject:

    {{ if eq .Data.lang "de" }}Neues Passwort für EntrepreneurAI{{ else if eq .Data.lang "fr" }}Nouveau mot de passe pour EntrepreneurAI{{ else if eq .Data.lang "es" }}Nueva contraseña para EntrepreneurAI{{ else if eq .Data.lang "pt" }}Nova senha do EntrepreneurAI{{ else }}New password for EntrepreneurAI{{ end }}
