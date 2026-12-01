/* ==========================================================
   FITCOM — dados editáveis (preencha aqui, sem mexer no layout)
   ========================================================== */
window.FITCOM = {
  contact: {
    // Somente dígitos com DDI+DDD. Ex.: "5571999999999". Vazio = usa o Instagram.
    whatsapp: "5575998254477",
    whatsappDisplay: "(75) 99825-4477",
    whatsappMessage: "Olá! Quero agendar uma aula com a FITCOM.",
    instagram: "https://www.instagram.com/fitcom.360",
    // Textos opcionais exibidos no rodapé (ex.: endereço, horário, CREF).
    info: "",
    registration: ""
  },

  /* Planos: price e conditions ficam vazios até serem confirmados.
     Quando "price" tiver valor, ele aparece no card automaticamente. */
  plans: [
    {
      id: "presencial",
      name: "Presencial",
      summary: "Aulas ao ar livre com acompanhamento direto do profissional.",
      features: ["Avaliação inicial", "Treino funcional e de força", "Correção de movimento em tempo real"],
      price: "",
      period: "",
      conditions: "",
      featured: false
    },
    {
      id: "personal",
      name: "Personal Trainer",
      summary: "O formato mais completo: atenção individual e plano sob medida.",
      features: ["Treino 100% personalizado", "Ajuste constante de carga e metas", "Horários combinados com você", "Acompanhamento próximo"],
      price: "",
      period: "",
      conditions: "",
      featured: true
    },
    {
      id: "online",
      name: "Online",
      summary: "Planilha personalizada e orientação à distância.",
      features: ["Plano de treino individual", "Suporte para dúvidas", "Treine onde estiver"],
      price: "",
      period: "",
      conditions: "",
      featured: false
    }
  ]
};
