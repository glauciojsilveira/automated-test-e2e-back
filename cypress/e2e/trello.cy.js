/// <reference types="cypress" />

describe('Trello API Automation - Fluxo de Teste Completo (GET + CRUD com Lista Explícita)', () => {
    
    // =========================================================================
    // VARIÁVEIS DE CONFIGURAÇÃO (Hardcoded) - SUBSTITUA PELOS SEUS VALORES REAIS
    // =========================================================================
    const TRELLO_URL = "https://api.trello.com/1";
    const KEY_TRELLO_GJS = "d077fbddcded484fabd7bc6ea7e92ceb"; 
    const TOKEN_TRELLO = "ATTA05c2e95dd7e7f8e0a0a85127f1ff59bff218493acbbf7ea07ebaa874be5083529F1DC9B5"; 
    // =========================================================================

    // Variáveis que armazenarão os IDs criados e serão compartilhadas entre os testes
    let board_id; // Armazena o ID do Board criado
    let list_id;  // Armazena o ID da Lista criada (novo requisito)
    let card_id;  // Armazena o ID do Card criado
    
    // Nomes de recursos dinâmicos
    const boardName = `TrelloGlaucio - ${Date.now()}`;
    const listName = "Cypress Glaucio"; 
    const cardName = `Cypress Card - ${Date.now()}`;
    
    before(() => {
        if (KEY_TRELLO_GJS.includes("SEU_VALOR") || TOKEN_TRELLO.includes("SEU_VALOR")) {
            cy.log('AVISO: As chaves de API/Token não foram substituídas. Os testes devem falhar.');
        }
    });

    // =========================================================================
    // 0. TESTE DE SAÚDE / AUTENTICAÇÃO
    // =========================================================================
    it('0. Verificar Autenticação e Listar Boards do Membro (GET /members/me/boards)', () => {
        cy.request({
            method: 'GET',
            url: `${TRELLO_URL}/members/me/boards`,
            qs: {
                key: KEY_TRELLO_GJS,
                token: TOKEN_TRELLO
            }
        }).then((response) => {
            expect(response.status).to.equal(200);
            expect(response.body).to.be.an('array');
            cy.log(`Teste de autenticação bem-sucedido.`);
        });
    });

    // =========================================================================
    // 1. CADASTRAR BOARD (POST)
    // =========================================================================
    it('1. Cadastrar um Board e capturar board_id (POST /boards/)', () => {
        cy.request({
            method: 'POST',
            url: `${TRELLO_URL}/boards/`,
            qs: {
                key: KEY_TRELLO_GJS,
                token: TOKEN_TRELLO,
                name: boardName
            }
        }).then((response) => {
            expect(response.status).to.equal(200);
            board_id = response.body.id;      // Captura board_id
            cy.log(`Board ID capturado: ${board_id}`);
        });
    });
    
    // =========================================================================
    // 2. CADASTRAR LISTA (POST) - NOVO PASSO
    // =========================================================================
    it('2. Cadastrar uma Lista e capturar list_id (POST /lists/)', () => {
        // Validação de dependência
        expect(board_id).to.exist;

        cy.request({
            method: 'POST',
            // Exemplo: https://api.trello.com/1/lists?name=Cypress Glaucio&idBoard={{board_id}}&key={{KEY}}&token={{TOKEN}}
            url: `${TRELLO_URL}/lists`,
            qs: {
                key: KEY_TRELLO_GJS,
                token: TOKEN_TRELLO,
                name: listName,
                idBoard: board_id // Usa o ID do board criado no passo 1
            }
        }).then((response) => {
            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('name', listName);

            // Captura list_id conforme solicitado no exemplo do Postman (response.id)
            list_id = response.body.id; 
            
            cy.log(`List ID capturado: ${list_id}`);
        });
    });

    // =========================================================================
    // 3. CADASTRAR CARD (POST)
    // =========================================================================
    it('3. Cadastrar um Card e capturar card_id (POST /cards/)', () => {
        // Validação de dependência
        expect(list_id).to.exist;

        cy.request({
            method: 'POST',
            // Exemplo: https://api.trello.com/1/cards?idList={{list_id}}&key={{KEY}}&token={{TOKEN}}
            url: `${TRELLO_URL}/cards/`,
            qs: {
                key: KEY_TRELLO_GJS,
                token: TOKEN_TRELLO,
                idList: list_id,  // Usa o ID da lista criado no passo 2
                name: cardName
            }
        }).then((response) => {
            expect(response.status).to.equal(200);
            card_id = response.body.id; // Captura card_id
            cy.log(`Card ID capturado: ${card_id}`);
        });
    });

    // =========================================================================
    // 4. EXCLUIR CARD (DELETE)
    // =========================================================================
    it('4. Excluir um Card (DELETE /cards/{id})', () => {
        // Validação de dependência
        expect(card_id).to.exist;

        cy.request({
            method: 'DELETE',
            url: `${TRELLO_URL}/cards/${card_id}`,
            qs: {
                key: KEY_TRELLO_GJS,
                token: TOKEN_TRELLO
            }
        }).then((response) => {
            expect(response.status).to.equal(200);
            cy.log(`Card ID ${card_id} excluído com sucesso.`);
        });
    });

    // =========================================================================
    // 5. EXCLUIR BOARD (DELETE)
    // =========================================================================
    it('5. Excluir um Board (DELETE /boards/{id})', () => {
        // Validação de dependência
        expect(board_id).to.exist;

        cy.request({
            method: 'DELETE',
            // Exemplo: https://api.trello.com/1/boards/{{board_id}}?key={{KEY}}&token={{TOKEN}}
            url: `${TRELLO_URL}/boards/${board_id}`,
            qs: {
                key: KEY_TRELLO_GJS,
                token: TOKEN_TRELLO
            }
        }).then((response) => {
            expect(response.status).to.equal(200);
            cy.log(`Board ID ${board_id} excluído com sucesso.`);
        });
    });
});