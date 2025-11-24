import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Upload, User } from 'lucide-react';
import { API_BASE, fetchJSON } from '@/lib/api';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  email: string;
  contact?: string | null;
  photoUrl?: string | null;
}

const AdminTeamManagement = () => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const response = await fetchJSON(`${API_BASE}/team-members`);
      // API returns { success: true, data: [...], message: "..." }
      const data = response?.data || response;
      if (Array.isArray(data)) {
        setTeamMembers(data);
      } else {
        console.warn('Unexpected response format:', response);
        setTeamMembers([]);
      }
    } catch (error: any) {
      console.error('Failed to fetch team members:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load team members',
        variant: 'destructive'
      });
      setTeamMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    photo: '',
    contact: '',
    email: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.role || !formData.email) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    try {
      if (editingMember) {
        // Update existing member
        await fetchJSON(`${API_BASE}/team-members/${editingMember.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: formData.name,
            role: formData.role,
            email: formData.email,
            contact: formData.contact || null,
            photoUrl: formData.photo || null,
          })
        });
        toast({
          title: 'Success',
          description: 'Team member updated successfully'
        });
      } else {
        // Add new member
        const response = await fetchJSON(`${API_BASE}/team-members`, {
          method: 'POST',
          body: JSON.stringify({
            name: formData.name,
            role: formData.role,
            email: formData.email,
            contact: formData.contact || null,
            photoUrl: formData.photo || null,
          })
        });
        toast({
          title: 'Success', 
          description: 'Team member added successfully'
        });
      }

      // Reset form and refresh list
      setFormData({ name: '', role: '', photo: '', contact: '', email: '' });
      setEditingMember(null);
      setIsDialogOpen(false);
      fetchTeamMembers();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save team member',
        variant: 'destructive'
      });
    }
  };

  const handleEdit = (member: TeamMember) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      role: member.role,
      photo: member.photoUrl || '',
      contact: member.contact || '',
      email: member.email
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await fetchJSON(`${API_BASE}/team-members/${id}`, {
        method: 'DELETE'
      });
      toast({
        title: 'Success',
        description: 'Team member deleted successfully'
      });
      fetchTeamMembers();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete team member',
        variant: 'destructive'
      });
    }
  };

  const handleAddNew = () => {
    setEditingMember(null);
    setFormData({ name: '', role: '', photo: '', contact: '', email: '' });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Team Management</h1>
          <p className="text-muted-foreground">Manage core team members and their roles</p>
        </div>
        
        <Button onClick={handleAddNew}>
          <Plus className="h-4 w-4 mr-2" />
          Add Team Member
        </Button>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingMember ? 'Edit Team Member' : 'Add New Team Member'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter full name"
                />
              </div>
              
              <div>
                <Label htmlFor="role">Role *</Label>
                <Input
                  id="role"
                  value={formData.role}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  placeholder="e.g. Tournament Director"
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="email@example.com"
                />
              </div>
              
              <div>
                <Label htmlFor="contact">Contact Number</Label>
                <Input
                  id="contact"
                  value={formData.contact}
                  onChange={(e) => handleInputChange('contact', e.target.value)}
                  placeholder="+91 9876543210"
                />
              </div>
              
              <div>
                <Label htmlFor="photo">Photo</Label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      id="photo-upload"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        
                        const formDataFile = new FormData();
                        formDataFile.append('photo', file);
                        
                        try {
                          const token = localStorage.getItem('adminToken');
                          const res = await fetch(`${API_BASE}/upload/team`, {
                            method: 'POST',
                            headers: token ? { 'Authorization': `Bearer ${token}` } : {},
                            body: formDataFile
                          });
                          
                          const body = await res.json();
                          const fileUrl = body?.data?.url;
                          
                          if (!res.ok || !fileUrl) {
                            toast({
                              title: 'Error',
                              description: body?.error || 'Failed to upload photo',
                              variant: 'destructive'
                            });
                            return;
                          }
                          
                          handleInputChange('photo', fileUrl);
                          toast({
                            title: 'Success',
                            description: 'Photo uploaded successfully'
                          });
                        } catch (err) {
                          console.error('Upload error', err);
                          toast({
                            title: 'Error',
                            description: 'Failed to upload photo',
                            variant: 'destructive'
                          });
                        }
                      }}
                    />
                    <label
                      htmlFor="photo-upload"
                      className="flex items-center gap-2 cursor-pointer px-3 py-2 border border-input rounded-md bg-background hover:bg-muted transition"
                    >
                      <Upload className="h-4 w-4" />
                      <span className="text-sm text-muted-foreground">Upload Photo</span>
                    </label>
                    <Input
                      id="photo"
                      value={formData.photo}
                      onChange={(e) => handleInputChange('photo', e.target.value)}
                      placeholder="Or enter photo URL"
                      className="flex-1"
                    />
                  </div>
                  {formData.photo && (
                    <div className="mt-2">
                      <img
                        src={formData.photo}
                        alt="Preview"
                        className="w-24 h-24 object-cover rounded-md border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSubmit} className="flex-1">
                  {editingMember ? 'Update' : 'Add'} Member
                </Button>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Team Members Grid */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading team members...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teamMembers.map((member) => (
          <Card key={member.id}>
            <CardHeader className="text-center">
              <div className="mx-auto w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                {member.photoUrl && member.photoUrl !== '/placeholder.svg' ? (
                  <img 
                    src={member.photoUrl} 
                    alt={member.name}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <CardTitle className="text-lg">{member.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{member.role}</p>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Email:</span> {member.email}</p>
                {member.contact && (
                  <p><span className="font-medium">Contact:</span> {member.contact}</p>
                )}
              </div>
              
              <div className="flex gap-2 mt-4">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleEdit(member)}
                  className="flex-1"
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Edit
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleDelete(member.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
          ))}
        </div>
      )}

      {!loading && teamMembers.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No team members added yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Start by adding your first team member
            </p>
            <Button onClick={handleAddNew}>
              <Plus className="h-4 w-4 mr-2" />
              Add Team Member
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminTeamManagement;