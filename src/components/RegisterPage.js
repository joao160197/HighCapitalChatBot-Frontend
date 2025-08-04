import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TextField, Button, Container, Typography, Box } from '@mui/material';
import { register } from '../services/api'; // Assuming you will create a register function in api.js

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    try {
      // The backend expects 'username' and 'email', 'password'
      await register({ username, email, password, confirmPassword });
      navigate('/login');
    } catch (err) {
      if (err.response && err.response.data) {
        const errorData = err.response.data;

        // Identity errors are often in an object with a 'errors' key
        if (errorData.errors) {
          setError(errorData.errors.join('\n')); // Join with newline for better readability
        } 
        // Sometimes the error is a simple string
        else if (typeof errorData === 'string') {
          setError(errorData);
        }
        // Handle other structured errors, like validation problem details
        else if (errorData.title) {
            setError(errorData.title);
        }
        else {
          setError('Falha no registro. Verifique os dados e tente novamente.');
        }
      } else {
        setError('Falha no registro. O servidor não respondeu ou ocorreu um erro de rede.');
      }
    console.error(err);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">
          Criar Conta
        </Typography>
        <Box component="form" onSubmit={handleRegister} sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="username"
            label="Nome de Usuário"
            name="username"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Senha"
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="confirmPassword"
            label="Confirmar Senha"
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {error && <Typography color="error" align="center" sx={{ whiteSpace: 'pre-line' }}>{error}</Typography>}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Registrar
          </Button>
          <Typography align="center">
            Já tem uma conta? <Link to="/login">Faça login</Link>
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default RegisterPage;
