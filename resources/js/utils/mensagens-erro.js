// Transforma o erro do axios numa lista de mensagens para mostrar na tela.
// 422 (validação do Laravel) vem assim: { errors: { titulo: ['...'], data_atividade: ['...'] } }
// Object.values junta as listas de cada campo e o flat deixa tudo numa lista só.
// Os outros erros (401, 403, 500) vêm com "error" ou "message".
export const mensagensDeErro = (error, padrao = 'Algo deu errado. A API está rodando?') => {
  const corpo = error?.response?.data;
  if (corpo?.errors) return Object.values(corpo.errors).flat();
  if (error?.response?.status === 403) return ['Você não tem permissão para fazer isso.'];
  return [corpo?.error || corpo?.message || padrao];
};
