import React, { useState, useEffect, useRef } from 'react';
import { getBots, createBot, getChatHistory, sendMessage, clearChatHistory, deleteBot } from '../services/api';
import { AppBar, Toolbar, Typography, Container, List, ListItem, ListItemText, TextField, Button, Box, Paper, FormControl, InputLabel, IconButton, ListItemButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const ChatPage = () => {
  const [bots, setBots] = useState([]);
  const [error, setError] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedBot, setSelectedBot] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [newBotName, setNewBotName] = useState('');
  const [newBotPersona, setNewBotPersona] = useState('');
  const [creationError, setCreationError] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchBots();
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      if (selectedBot) {
        try {
          setChatHistory([]);
          setLoadingHistory(true);
          setError('');
          const response = await getChatHistory(selectedBot);
          if (response && Array.isArray(response.data)) {
            const formattedHistory = response.data.map(msg => ({
              sender: msg.isFromUser ? 'user' : 'bot',
              text: msg.content
            }));
            setChatHistory(formattedHistory);
          } else {
            setChatHistory([]); // Garante que o histórico seja um array vazio se a resposta for inválida
          }
        } catch (error) {
          console.error('Failed to fetch chat history', error);
          setError('Não foi possível carregar o histórico de mensagens.');
        } finally {
          setLoadingHistory(false);
        }
      } else {
        setChatHistory([]);
      }
    };

    fetchHistory();
  }, [selectedBot]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const fetchBots = async () => {
    try {
      const response = await getBots();
      setBots(response.data);
    } catch (error) {
      console.error('Failed to fetch bots', error);
    }
  };



  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedBot) return;

    const messageToSend = message;
    setMessage('');

    const optimisticUserMessage = { sender: 'user', text: messageToSend };
    setChatHistory(prev => [...prev, optimisticUserMessage]);

    try {
      const response = await sendMessage(selectedBot, messageToSend);
      if (response && Array.isArray(response.data)) {
        const formattedHistory = response.data.map(msg => ({
          sender: msg.isFromUser ? 'user' : 'bot',
          text: msg.content
        }));
        setChatHistory(formattedHistory);
      } else {
        setError('Ocorreu um erro ao atualizar a conversa.');
        setChatHistory(prev => prev.filter(msg => msg !== optimisticUserMessage));
      }
    } catch (error) {
      console.error('Failed to send message', error);
      setError('Falha ao enviar mensagem. A conversa não foi salva.');
      setChatHistory(prev => prev.filter(msg => msg !== optimisticUserMessage));
    }
  };

  const handleClearHistory = async () => {
    if (!selectedBot) return;

    try {
      await clearChatHistory(selectedBot);
      setChatHistory([]); // Limpa o histórico na tela
    } catch (error) {
      console.error('Failed to clear chat history', error);
      setError('Não foi possível limpar o histórico.');
    }
  };

  const handleDeleteBot = async (botId) => {
    if (window.confirm('Tem certeza que deseja apagar este bot? Esta ação não pode ser desfeita.')) {
        try {
            await deleteBot(botId);
            setBots(bots.filter(bot => bot.id !== botId));
            if (selectedBot && selectedBot.id === botId) {
                setSelectedBot(null);
                setChatHistory([]);
            }
        } catch (error) {
            console.error('Failed to delete bot:', error);
            setError('Falha ao apagar o bot.');
        }
    }
  };

  const handleCreateBot = async (e) => {
    e.preventDefault();
    setCreationError(''); // Limpa o erro anterior
    if (!newBotName.trim() || !newBotPersona.trim()) return;

    try {
      await createBot(newBotName, newBotPersona);
      setNewBotName('');
      setNewBotPersona('');
      fetchBots(); 
    } catch (error) {
      if (error.response && error.response.data) {
      const errorData = error.response.data;
      if (typeof errorData === 'string') {
        setCreationError(errorData);
      } else if (errorData.errors) {
        const messages = Object.values(errorData.errors).flat();
        setCreationError(messages.join(' '));
      } else {
        setCreationError('Falha ao criar o bot. Verifique os dados.');
      }
    } else {
      setCreationError('Falha ao criar o bot. O servidor não respondeu.');
    }
    console.error('Failed to create bot', error);
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Box component="nav" sx={{ width: 280, flexShrink: 0, bgcolor: '#2c3e50' }}>
        <AppBar position="static" elevation={0} sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'transparent' }}>
          <Toolbar>
            <Typography variant="h6" sx={{ color: '#ecf0f1', pl: 2 }}>Meus Bots</Typography>
          </Toolbar>
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1 }}>
            <Box component="form" onSubmit={handleCreateBot} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField 
                label="Nome do Bot" 
                value={newBotName} 
                onChange={e => setNewBotName(e.target.value)} 
                fullWidth 
                size="small" 
                variant="outlined"
                InputLabelProps={{ style: { color: '#bdc3c7' } }}
                sx={{ input: { color: '#ecf0f1' }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#34495e' }, '&:hover fieldset': { borderColor: '#7f8c8d' } } }}
              />
              <TextField 
                label="Persona" 
                value={newBotPersona} 
                onChange={e => setNewBotPersona(e.target.value)} 
                fullWidth 
                size="small" 
                variant="outlined"
                InputLabelProps={{ style: { color: '#bdc3c7' } }}
                sx={{ textarea: { color: '#ecf0f1' }, '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#34495e' }, '&:hover fieldset': { borderColor: '#7f8c8d' } } }}
              />
              <Button type="submit" variant="contained" color="secondary" fullWidth sx={{ bgcolor: '#9b59b6', '&:hover': { bgcolor: '#8e44ad' } }}>Criar Bot</Button>
              {creationError && <Typography color="error" sx={{ mt: 1 }}>{creationError}</Typography>}
            </Box>
            <FormControl fullWidth>
              <InputLabel id="bot-select-label" sx={{ color: '#bdc3c7' }}>Selecione um Bot</InputLabel>
              <List sx={{ maxHeight: 150, overflow: 'auto', bgcolor: '#2c3e50', color: '#ecf0f1', borderRadius: 1, my: 2 }}>
                {bots.map((bot) => (
                  <ListItem key={bot.id} disablePadding>
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                      <ListItemButton onClick={() => setSelectedBot(bot.id)} selected={selectedBot === bot.id} sx={{ flexGrow: 1 }}>
                        <ListItemText primary={bot.name} />
                      </ListItemButton>
                      <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteBot(bot.id)} sx={{ color: '#bdc3c7', ml: 1 }}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </ListItem>
                ))}
              </List>
            </FormControl>
          </Box>
        </AppBar>
      </Box>

      <Container sx={{ display: 'flex', flexDirection: 'column', height: '100vh', py: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" gutterBottom>High Capital Chat</Typography>
          {selectedBot && (
            <Button variant="outlined" color="secondary" onClick={handleClearHistory}>
              Limpar Histórico
            </Button>
          )}
        </Box>
        <Paper elevation={2} sx={{ flexGrow: 1, overflowY: 'auto', p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
          <List>
            {loadingHistory && <ListItem><ListItemText primary="Carregando histórico..." /></ListItem>}
            {error && <ListItem><Typography color="error">{error}</Typography></ListItem>}
            {!loadingHistory && !error && chatHistory.map((chat, index) => (
              <ListItem key={index} sx={{ display: 'flex', justifyContent: chat.sender === 'user' ? 'flex-end' : 'flex-start', mb: 1 }}>
                <Paper 
                  elevation={1} 
                  sx={{
                    p: 1.5, 
                    bgcolor: chat.sender === 'user' ? 'primary.main' : '#e0e0e0',
                    color: chat.sender === 'user' ? 'primary.contrastText' : 'text.primary',
                    borderRadius: chat.sender === 'user' ? '20px 20px 5px 20px' : '20px 20px 20px 5px',
                    maxWidth: '75%'
                  }}
                >
                  <ListItemText primary={chat.text} />
                </Paper>
              </ListItem>
            ))}
            <div ref={chatEndRef} />
          </List>
        </Paper>
        <Box component="form" onSubmit={handleSendMessage} sx={{ p: 2, display: 'flex' }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Digite sua mensagem..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={!selectedBot}
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={!selectedBot || !message.trim()}
            sx={{ ml: 1 }}
          >
            Enviar
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default ChatPage;
