const config = {
  "appName": "Academia Fitness",
  "description": "Gestão de Academia — alunos, planos, treinos e pagamentos.",
  "tagline": "Gestão fitness",
  "resource": {
    "route": "/alunos",
    "listPath": "/api/alunos",
    "label": "Alunos",
    "subtitle": "Alunos matriculados na academia",
    "fields": [
      {
        "name": "name",
        "label": "Nome completo",
        "required": true
      },
      {
        "name": "cpf",
        "label": "CPF",
        "required": true
      },
      {
        "name": "email",
        "label": "E-mail",
        "type": "email"
      },
      {
        "name": "phone",
        "label": "Telefone"
      },
      {
        "name": "plan",
        "label": "Plano"
      },
      {
        "name": "status",
        "label": "Status",
        "type": "select",
        "options": [
          "ativo",
          "inativo",
          "trancado"
        ],
        "default": "ativo"
      }
    ],
    "columns": [
      {
        "key": "name",
        "label": "Nome"
      },
      {
        "key": "cpf",
        "label": "CPF"
      },
      {
        "key": "phone",
        "label": "Telefone"
      },
      {
        "key": "plan",
        "label": "Plano"
      },
      {
        "key": "status",
        "label": "Status"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Módulos",
      "value": "4",
      "hint": "Alunos, planos, treinos, pagamentos"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;
