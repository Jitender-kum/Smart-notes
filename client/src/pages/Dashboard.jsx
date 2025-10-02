import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotes } from '../context/NotesContext';
import { useAuth } from '../context/AuthContext';
import { 
    Grid, 
    Typography, 
    CircularProgress, 
    Alert, 
    Button, 
    Container, 
    Box, 
    Paper, 
    Chip,
    Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle // <-- Dialog imports
} from '@mui/material';

const Dashboard = () => {
    // Context से सभी CRUD functions और state निकालें
    const { notes, loading, error, fetchNotes, deleteNote } = useNotes();
    const { logout } = useAuth();
    const navigate = useNavigate();
    
    // State for Delete Confirmation Modal
    const [openDelete, setOpenDelete] = useState(false);
    const [noteToDelete, setNoteToDelete] = useState(null);

    // Initial load पर notes fetch करें
    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]); 

    // Confirmation Modal functions
    const handleDeleteClick = (noteId) => {
        setNoteToDelete(noteId);
        setOpenDelete(true);
    };

    const handleConfirmDelete = async () => {
        setOpenDelete(false);
        if (noteToDelete) {
            try {
                await deleteNote(noteToDelete); // Context function call
            } catch (error) {
                console.error("Error deleting note:", error);
            }
        }
        setNoteToDelete(null);
    };

    const handleCloseDelete = () => {
        setOpenDelete(false);
        setNoteToDelete(null);
    };


    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                <CircularProgress />
            </Box>
        );
    }

    // Note Card Component
    const NoteCard = ({ note }) => (
        <Paper 
            elevation={6} 
            sx={{ 
                p: 3, 
                height: '100%', 
                borderRadius: '12px',
                borderLeft: '5px solid #3f51b5', 
                transition: 'transform 0.2s',
                '&:hover': {
                    transform: 'translateY(-4px)', 
                    boxShadow: 8,
                }
            }}
        >
            <Typography variant="h5" gutterBottom sx={{ fontWeight: '600', color: '#3f51b5', mb: 1 }}>
                {note.title}
            </Typography>
            
            <Typography 
                variant="body1" 
                color="text.primary" 
                sx={{ mb: 2, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', minHeight: '60px' }}
            >
                {note.content}
            </Typography>

            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                {note.tags.map((tag, index) => (
                    <Chip 
                        key={index} 
                        label={tag} 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                    />
                ))}
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Last Updated: {new Date(note.updatedAt).toLocaleDateString()}
            </Typography>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                {/* EDIT Button: /edit/:id route पर navigate करेगा */}
                <Button 
                    size="small" 
                    variant="text" 
                    color="primary"
                    onClick={() => navigate(`/edit/${note._id}`)} 
                >
                    Edit
                </Button>
                
                {/* DELETE Button: Confirmation modal खोलेगा */}
                <Button 
                    size="small" 
                    variant="text" 
                    color="error"
                    onClick={() => handleDeleteClick(note._id)} 
                >
                    Delete
                </Button>
            </Box>
        </Paper>
    );

    return (
        <Container maxWidth="lg">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    My Smart Notes ({notes.length})
                </Typography>
                <Box>
                    <Button variant="contained" color="primary" sx={{ mr: 1 }} onClick={() => navigate('/new')}>
                        Create New Note
                    </Button>
                    <Button variant="outlined" color="error" onClick={logout}>
                        Logout
                    </Button>
                </Box>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}
            
            {notes.length === 0 && !loading ? (
                <Alert severity="info">You don't have any notes yet. Create one!</Alert>
            ) : (
                <Grid container spacing={3}>
                    {notes.map((note) => (
                        <Grid item key={note._id} xs={12} sm={6} md={4}>
                            <NoteCard note={note} />
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Delete Confirmation Modal */}
            <Dialog
                open={openDelete}
                onClose={handleCloseDelete}
            >
                <DialogTitle>{"Confirm Delete"}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this note permanently? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDelete} color="primary" autoFocus>
                        Cancel
                    </Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default Dashboard;
