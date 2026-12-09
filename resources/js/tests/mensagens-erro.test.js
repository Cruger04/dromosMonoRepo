import { describe, test, expect } from 'vitest';
import { mensagensDeErro } from '../utils/mensagens-erro';

// Teste de FUNÇÃO: entra um erro parecido com o do axios, confere a lista de mensagens que sai.
// Não precisa da API rodando: o erro é montado aqui no teste.
describe('mensagensDeErro', () => {
  test('erro 422 do Laravel vira uma lista com as mensagens de todos os campos', () => {
    const erro = {
      response: {
        status: 422,
        data: { errors: { titulo: ['O título é obrigatório.'], data_atividade: ['A data é obrigatória.'] } },
      },
    };
    expect(mensagensDeErro(erro)).toEqual(['O título é obrigatório.', 'A data é obrigatória.']);
  });

  test('erro 403 mostra a mensagem de sem permissão', () => {
    const erro = { response: { status: 403, data: { message: 'This action is unauthorized.' } } };
    expect(mensagensDeErro(erro)).toEqual(['Você não tem permissão para fazer isso.']);
  });

  test('sem resposta da API (API desligada) usa a mensagem padrão', () => {
    const erro = { message: 'Network Error' }; // o axios não recebeu resposta nenhuma
    expect(mensagensDeErro(erro, 'A API está rodando?')).toEqual(['A API está rodando?']);
  });
});
