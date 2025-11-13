// Elementos do DOM
const quantityInput = document.getElementById('quantity');
const emailDomainSelect = document.getElementById('emailDomain');
const generateBtn = document.getElementById('generateBtn');
const resultsGrid = document.getElementById('resultsGrid');
const downloadBtn = document.getElementById('downloadBtn');
const successAlert = document.getElementById('successAlert');
const errorAlert = document.getElementById('errorAlert');

// DDDs brasileiros (exemplos)
const ddds = [
    '11', '12', '13', '14', '15', '16', '17', '18', '19', // SP e região
    '21', '22', '24', '27', '28', // RJ e ES
    '31', '32', '33', '34', '35', '37', '38', // MG
    '41', '42', '43', '44', '45', '46', // PR
    '47', '48', '49', // SC
    '51', '53', '54', '55', // RS
    '61', '62', '63', '64', '65', '66', '67', // Centro-Oeste
    '68', '69', // Norte
    '71', '73', '74', '75', '77', // BA e região
    '79', // SE
    '81', '82', '83', '84', '85', '86', '87', '88', '89' // Nordeste
];

// Domínios de email comuns
const emailDomains = [
    'gmail.com', 'hotmail.com', 'yahoo.com', 'outlook.com', 'icloud.com',
    'protonmail.com', 'aol.com', 'live.com', 'bol.com.br', 'uol.com.br'
];

// Variáveis para armazenar dados
let namesData = [];
let surnamesData = [];
let nicknamesData = [];
let historyData = [];
let generatedData = [];

// Carregar dados do arquivo de nomes
async function loadNamesData() {
    try {
        const response = await fetch('nomes.txt');
        if (!response.ok) {
            throw new Error('Arquivo de nomes não encontrado');
        }
        const text = await response.text();
        
        // Processar seções
        const lines = text.split('\n');
        let currentSection = '';
        
        for (let line of lines) {
            line = line.trim();
            
            if (line === 'NOMES:') {
                currentSection = 'NOMES';
                continue;
            } else if (line === 'SOBRENOMES:') {
                currentSection = 'SOBRENOMES';
                continue;
            } else if (line === 'NICKNAMES:') {
                currentSection = 'NICKNAMES';
                continue;
            } else if (line === '') {
                continue; // Pular linhas vazias
            }
            
            if (currentSection === 'NOMES' && line) {
                namesData.push(line);
            } else if (currentSection === 'SOBRENOMES' && line) {
                surnamesData.push(line);
            } else if (currentSection === 'NICKNAMES' && line) {
                nicknamesData.push(line);
            }
        }

        console.log(`Carregados ${namesData.length} nomes, ${surnamesData.length} sobrenomes e ${nicknamesData.length} nicknames do arquivo`);
        
    } catch (error) {
        console.error('Erro ao carregar dados de nomes:', error);
        showError('Erro ao carregar dados de nomes. Verifique se o arquivo "nomes.txt" existe e tem o formato correto.');
    }
}

// Carregar histórico
async function loadHistory() {
    try {
        const response = await fetch('historico.txt');
        if (response.ok) {
            const text = await response.text();
            // Processar histórico existente
            const sections = text.split('\n\n');
            let allRecords = [];
            
            for (let section of sections) {
                const lines = section.split('\n');
                const sectionType = lines[0];
                
                if (sectionType === 'NOMES:' || sectionType === 'E-MAILS:' || sectionType === 'NUMEROS:') {
                    for (let i = 1; i < lines.length; i++) {
                        if (lines[i].trim()) {
                            const parts = lines[i].split(' ');
                            const number = parts[0].substring(1); // Remove o #
                            const data = parts.slice(1).join(' ');
                            
                            if (!allRecords[number - 1]) {
                                allRecords[number - 1] = { name: '', email: '', phone: '' };
                            }
                            
                            if (sectionType === 'NOMES:') {
                                allRecords[number - 1].name = data;
                            } else if (sectionType === 'E-MAILS:') {
                                allRecords[number - 1].email = data;
                            } else if (sectionType === 'NUMEROS:') {
                                allRecords[number - 1].phone = data;
                            }
                        }
                    }
                }
            }
            
            // Converter para formato de histórico
            historyData = allRecords.filter(record => record.name && record.email && record.phone)
                                   .map(record => `${record.name}|${record.email}|${record.phone}`);
            
            console.log(`Carregados ${historyData.length} registros do histórico`);
        } else {
            console.log('Arquivo de histórico não encontrado, criando um novo');
        }
    } catch (error) {
        console.log('Arquivo de histórico não encontrado, criando um novo');
    }
}

// Gerar nome completo aleatório
function generateFullName() {
    if (namesData.length === 0 || surnamesData.length === 0) {
        console.error('Dados insuficientes:', { names: namesData.length, surnames: surnamesData.length });
        return 'Nome Indisponível';
    }

    // Selecionar 1-3 nomes
    const numNames = Math.floor(Math.random() * 3) + 1;
    const selectedNames = [];
    for (let i = 0; i < numNames; i++) {
        selectedNames.push(namesData[Math.floor(Math.random() * namesData.length)]);
    }

    // Selecionar 1-3 sobrenomes
    const numSurnames = Math.floor(Math.random() * 3) + 1;
    const selectedSurnames = [];
    for (let i = 0; i < numSurnames; i++) {
        selectedSurnames.push(surnamesData[Math.floor(Math.random() * surnamesData.length)]);
    }

    return [...selectedNames, ...selectedSurnames].join(' ');
}

// Gerar número de telefone brasileiro
function generatePhoneNumber() {
    const ddd = ddds[Math.floor(Math.random() * ddds.length)];
    // Número sempre começa com 9 (celular) + 8 dígitos aleatórios
    const number = '9' + Math.floor(10000000 + Math.random() * 90000000).toString();
    return `55${ddd}${number}`;
}

// Obter domínio de email baseado na seleção do usuário
function getEmailDomain() {
    const selectedDomain = emailDomainSelect.value;
    if (selectedDomain === 'aleatorio') {
        return emailDomains[Math.floor(Math.random() * emailDomains.length)];
    }
    return selectedDomain;
}

// Remover acentos e caracteres especiais
function cleanText(text) {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Gerar email balanceado e realista
function generateEmail(name) {
    // 15% de chance de usar nickname
    const useNickname = Math.random() < 0.15;
    
    let username;
    const nameParts = name.toLowerCase().split(' ');
    const cleanNameParts = nameParts.map(part => cleanText(part));

    if (useNickname && nicknamesData.length > 0) {
        // Caso nickname: nickname + 1-2 partes do nome + números
        const nickname = nicknamesData[Math.floor(Math.random() * nicknamesData.length)];
        
        // Escolher 1-2 partes do nome para combinar
        const nameElements = [];
        if (cleanNameParts.length > 1) {
            const numElements = Math.floor(Math.random() * 2) + 1;
            for (let i = 0; i < numElements; i++) {
                const randomPart = cleanNameParts[Math.floor(Math.random() * cleanNameParts.length)];
                if (!nameElements.includes(randomPart)) {
                    nameElements.push(randomPart);
                }
            }
        } else {
            nameElements.push(cleanNameParts[0]);
        }
        
        username = nickname + nameElements.join('');
        
    } else {
        // Caso normal: combinação balanceada de partes do nome
        const numElements = Math.min(cleanNameParts.length, Math.floor(Math.random() * 2) + 2);
        
        // Selecionar partes aleatórias do nome, garantindo variedade
        const selectedParts = [];
        const usedIndices = new Set();
        
        while (selectedParts.length < numElements && usedIndices.size < cleanNameParts.length) {
            const randomIndex = Math.floor(Math.random() * cleanNameParts.length);
            if (!usedIndices.has(randomIndex)) {
                selectedParts.push(cleanNameParts[randomIndex]);
                usedIndices.add(randomIndex);
            }
        }
        
        username = selectedParts.join('');
    }

    // Adicionar números (sempre entre 2-4 dígitos)
    const randomNumbers = Math.floor(10 + Math.random() * 90); // 10-99 (2 dígitos)
    username += randomNumbers;

    // Garantir que o username tenha entre 8 e 20 caracteres
    if (username.length > 20) {
        username = username.substring(0, 20);
    } else if (username.length < 8) {
        // Se ainda estiver muito curto, adiciona mais um elemento do nome
        const availableParts = cleanNameParts.filter(part => !username.includes(part));
        if (availableParts.length > 0) {
            const extraPart = availableParts[Math.floor(Math.random() * availableParts.length)];
            username = extraPart.substring(0, 3) + username;
        }
    }

    const domain = getEmailDomain();
    return `${username}@${domain}`;
}

// Verificar se dado já existe no histórico
function isDuplicate(name, email, phone) {
    return historyData.some(record => {
        const [hName, hEmail, hPhone] = record.split('|');
        return hName === name || hEmail === email || hPhone === phone;
    });
}

// Copiar texto para área de transferência
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        // Mostrar feedback visual
        const originalText = button.innerHTML;
        button.innerHTML = '✓ Copiado!';
        button.style.backgroundColor = '#27ae60';
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.style.backgroundColor = '';
        }, 2000);
    }).catch(err => {
        console.error('Erro ao copiar:', err);
        button.innerHTML = 'Erro!';
        button.style.backgroundColor = '#e74c3c';
        
        setTimeout(() => {
            button.innerHTML = 'Copiar';
            button.style.backgroundColor = '';
        }, 2000);
    });
}

// Gerar dados
function generateData(quantity) {
    const newData = [];

    for (let i = 0; i < quantity; i++) {
        let name, email, phone;
        let attempts = 0;
        const maxAttempts = 100; // Evitar loop infinito

        do {
            // Gerar nome completo
            name = generateFullName();
            // Gerar email baseado no nome
            email = generateEmail(name);
            // Gerar número de telefone
            phone = generatePhoneNumber();
            attempts++;
        } while (isDuplicate(name, email, phone) && attempts < maxAttempts);

        if (attempts >= maxAttempts) {
            console.warn('Não foi possível gerar dados únicos após várias tentativas');
        }

        newData.push({ name, email, phone });

        // Adicionar ao histórico
        historyData.push(`${name}|${email}|${phone}`);
    }

    return newData;
}

// Formatar histórico para estrutura organizada
function formatHistoryData() {
    const names = [];
    const emails = [];
    const phones = [];

    historyData.forEach((record, index) => {
        const [name, email, phone] = record.split('|');
        const number = (index + 1).toString().padStart(2, '0');

        names.push(`#${number} ${name}`);
        emails.push(`#${number} ${email}`);
        phones.push(`#${number} ${phone}`);
    });

    return `NOMES:\n${names.join('\n')}\n\nE-MAILS:\n${emails.join('\n')}\n\nNUMEROS:\n${phones.join('\n')}`;
}

// Exibir resultados
function displayResults(data) {
    resultsGrid.innerHTML = '';

    data.forEach((item, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';

        resultItem.innerHTML = `
            <div class="data-row">
                <h3>Nome:</h3>
                <button class="copy-btn" data-text="${item.name}">Copiar</button>
            </div>
            <p>${item.name}</p>
            
            <div class="data-row">
                <h3>Email:</h3>
                <button class="copy-btn" data-text="${item.email}">Copiar</button>
            </div>
            <p>${item.email}</p>
            
            <div class="data-row">
                <h3>Telefone:</h3>
                <button class="copy-btn" data-text="${item.phone}">Copiar</button>
            </div>
            <p>${item.phone}</p>
        `;

        resultsGrid.appendChild(resultItem);
    });

    // Adicionar event listeners aos botões de cópia
    document.querySelectorAll('.copy-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const textToCopy = e.target.getAttribute('data-text');
            copyToClipboard(textToCopy, e.target);
        });
    });

    downloadBtn.style.display = 'block';
}

// Baixar histórico atualizado
function downloadHistory() {
    const content = formatHistoryData();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'historico.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Mostrar alerta de sucesso
function showSuccess(message) {
    successAlert.textContent = message;
    successAlert.style.display = 'block';
    errorAlert.style.display = 'none';

    // Ocultar após 5 segundos
    setTimeout(() => {
        successAlert.style.display = 'none';
    }, 5000);
}

// Mostrar alerta de erro
function showError(message) {
    errorAlert.textContent = message;
    errorAlert.style.display = 'block';
    successAlert.style.display = 'none';

    // Ocultar após 5 segundos
    setTimeout(() => {
        errorAlert.style.display = 'none';
    }, 5000);
}

// Inicializar
async function init() {
    await loadNamesData();
    await loadHistory();

    generateBtn.addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value);

        if (isNaN(quantity) || quantity < 1) {
            showError('Por favor, insira uma quantidade válida (mínimo 1)');
            return;
        }

        if (namesData.length === 0 || surnamesData.length === 0) {
            showError(`Não foi possível carregar os dados de nomes. Nomes: ${namesData.length}, Sobrenomes: ${surnamesData.length}`);
            return;
        }

        generatedData = generateData(quantity);
        displayResults(generatedData);
        showSuccess(`${quantity} dados gerados com sucesso!`);
    });

    downloadBtn.addEventListener('click', downloadHistory);
}

// Iniciar a aplicação
init();



//https://www.alura.com.br/imersao-dev-google?utm_source=buzzlead&utm_medium=link&utm_content=GZKKLMJ&utm_campaign=imersao-dev-google_inscricoes&utm_term=buzzlead