import React, { useEffect, useState } from 'react';
import { Container, Typography, Button, Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';

const HomePage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Verifica se o usuário está autenticado ao carregar o componente
    const token = localStorage.getItem('authToken');
    setIsAuthenticated(!!token);
  }, []);

  const handleAccessBots = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate('/login');
    }
  };

  return (
    <Container maxWidth="md" sx={{ textAlign: 'center', mt: 8 }}>
      <Typography variant="h2" component="h1" gutterBottom>
        Bem-vindo ao High Capital Bot
      </Typography>
      <Typography variant="h5" color="text.secondary" paragraph>
        Crie e gerencie seus chatbots de forma fácil e intuitiva. Automatize conversas, integre com seus serviços e melhore o atendimento.
      </Typography>
      <Box sx={{ mt: 4 }}>
        {!isAuthenticated ? (
          <>
            <Button variant="contained" color="primary" component={Link} to="/login" sx={{ mr: 2 }}>
              Fazer Login
            </Button>
            <Button variant="outlined" color="primary" onClick={handleAccessBots}>
              Acessar meus Bots
            </Button>
          </>
        ) : (
          <Button 
            variant="contained" 
            color="primary" 
            component={Link} 
            to="/chat"
            size="large"
          >
            Acessar meus Bots
          </Button>
        )}
      </Box>
    </Container>
  );
};

export default HomePage;
