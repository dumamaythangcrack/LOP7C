/**
 * ============================================
 * VIOLATION MANAGEMENT
 * ============================================
 */

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit2, Trash2, Zap } from 'lucide-react';
import { 
  getViolations, 
  getStudents, 
  createViolation, 
  updateViolation, 
  deleteViolation,
  createMultipleViolations 
} from '@/lib/services';
import { 
  getCurrentWeek, 
  translateDay, 
  translateSeverity, 
  getSeverityColor,
  validateViolationForm 
} from '@/utils/helpers';
import type { Student, Violation, ViolationSeverity, DayOfWeek } from '@/types';

const days: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'in_week'];
const severities: ViolationSeverity[] = ['light', 'medium', 'heavy'];

export function ViolationManagement() {
  const [violations, setViolations] = useState<Violation[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredViolations, setFilteredViolations] = useState<Violation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter states
  const [filterStudent, setFilterStudent] = useState<string>('all');
  const [filterWeek, setFilterWeek] = useState<string>('all');
  
  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBulkAddDialogOpen, setIsBulkAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedViolation, setSelectedViolation] = useState<Violation | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    student_id: '',
    week: getCurrentWeek(),
    day: 'Mon' as DayOfWeek,
    type: 'normal' as 'normal' | 'in_week',
    content: '',
    severity: 'light' as ViolationSeverity,
  });
  const [bulkStudents, setBulkStudents] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterViolations();
  }, [searchQuery, filterStudent, filterWeek, violations]);

  async function loadData() {
    try {
      setIsLoading(true);
      const [violationsData, studentsData] = await Promise.all([
        getViolations(),
        getStudents(),
      ]);
      setViolations(violationsData);
      setFilteredViolations(violationsData);
      setStudents(studentsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function filterViolations() {
    let filtered = [...violations];
    
    if (searchQuery.trim()) {
      filtered = filtered.filter(v =>
        v.student?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (filterStudent !== 'all') {
      filtered = filtered.filter(v => v.student_id === filterStudent);
    }
    
    if (filterWeek !== 'all') {
      filtered = filtered.filter(v => v.week === parseInt(filterWeek));
    }
    
    setFilteredViolations(filtered);
  }

  function resetForm() {
    setFormData({
      student_id: '',
      week: getCurrentWeek(),
      day: 'Mon',
      type: 'normal',
      content: '',
      severity: 'light',
    });
    setBulkStudents([]);
    setFormError('');
  }

  function handleAddClick() {
    resetForm();
    setIsAddDialogOpen(true);
  }

  function handleBulkAddClick() {
    resetForm();
    setIsBulkAddDialogOpen(true);
  }

  function handleEditClick(violation: Violation) {
    setSelectedViolation(violation);
    setFormData({
      student_id: violation.student_id,
      week: violation.week,
      day: violation.day,
      type: violation.type,
      content: violation.content,
      severity: violation.severity,
    });
    setFormError('');
    setIsEditDialogOpen(true);
  }

  function handleDeleteClick(violation: Violation) {
    setSelectedViolation(violation);
    setIsDeleteDialogOpen(true);
  }

  async function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    const validation = validateViolationForm({
      student_id: formData.student_id,
      content: formData.content,
      week: formData.week,
    });
    
    if (!validation.valid) {
      setFormError(validation.error || 'Lỗi không xác định');
      return;
    }

    setIsSubmitting(true);

    try {
      await createViolation(formData);
      await loadData();
      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Không thể thêm lỗi');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleBulkAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    if (bulkStudents.length === 0) {
      setFormError('Vui lòng chọn ít nhất một học sinh');
      return;
    }

    if (!formData.content.trim()) {
      setFormError('Vui lòng nhập nội dung lỗi');
      return;
    }

    setIsSubmitting(true);

    try {
      const violations = bulkStudents.map(studentId => ({
        ...formData,
        student_id: studentId,
      }));
      
      await createMultipleViolations(violations);
      await loadData();
      setIsBulkAddDialogOpen(false);
      resetForm();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Không thể thêm lỗi');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedViolation) return;

    setFormError('');

    const validation = validateViolationForm({
      student_id: formData.student_id,
      content: formData.content,
      week: formData.week,
    });
    
    if (!validation.valid) {
      setFormError(validation.error || 'Lỗi không xác định');
      return;
    }

    setIsSubmitting(true);

    try {
      await updateViolation(selectedViolation.id, formData);
      await loadData();
      setIsEditDialogOpen(false);
      resetForm();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Không thể cập nhật');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!selectedViolation) return;

    try {
      await deleteViolation(selectedViolation.id);
      await loadData();
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Error deleting violation:', error);
    }
  }

  // Get unique weeks for filter
  const uniqueWeeks = Array.from(new Set(violations.map(v => v.week))).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Quản lý lỗi vi phạm
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Tổng số: {violations.length} lỗi
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleBulkAddClick}>
            <Zap className="h-4 w-4 mr-2" />
            Thêm nhanh
          </Button>
          <Button onClick={handleAddClick}>
            <Plus className="h-4 w-4 mr-2" />
            Thêm lỗi
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Tìm kiếm..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStudent} onValueChange={setFilterStudent}>
          <SelectTrigger>
            <SelectValue placeholder="Lọc theo học sinh" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả học sinh</SelectItem>
            {students.map(s => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterWeek} onValueChange={setFilterWeek}>
          <SelectTrigger>
            <SelectValue placeholder="Lọc theo tuần" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả tuần</SelectItem>
            {uniqueWeeks.map(w => (
              <SelectItem key={w} value={w.toString()}>Tuần {w}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Violations List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : filteredViolations.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {searchQuery || filterStudent !== 'all' || filterWeek !== 'all' 
            ? 'Không tìm thấy lỗi nào' 
            : 'Chưa có lỗi vi phạm nào'}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredViolations.map((violation) => (
            <Card key={violation.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2 mb-2">
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {violation.student?.name}
                      </span>
                      <Badge className={getSeverityColor(violation.severity)}>
                        {translateSeverity(violation.severity)}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Tuần {violation.week} - {translateDay(violation.day)}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      {violation.content}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(violation.created_at).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditClick(violation)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteClick(violation)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm lỗi vi phạm</DialogTitle>
            <DialogDescription>
              Ghi nhận lỗi vi phạm mới
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit}>
            <div className="space-y-4 py-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              <div className="space-y-2">
                <Label>Học sinh</Label>
                <Select 
                  value={formData.student_id} 
                  onValueChange={(v) => setFormData({...formData, student_id: v})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn học sinh" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tuần</Label>
                  <Input
                    type="number"
                    min={1}
                    max={52}
                    value={formData.week}
                    onChange={(e) => setFormData({...formData, week: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Thứ</Label>
                  <Select 
                    value={formData.day} 
                    onValueChange={(v) => setFormData({...formData, day: v as DayOfWeek})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map(d => (
                        <SelectItem key={d} value={d}>{translateDay(d)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mức độ</Label>
                <Select 
                  value={formData.severity} 
                  onValueChange={(v) => setFormData({...formData, severity: v as ViolationSeverity})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {severities.map(s => (
                      <SelectItem key={s} value={s}>{translateSeverity(s)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nội dung lỗi</Label>
                <Input
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  placeholder="Nhập nội dung lỗi..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang thêm...' : 'Thêm lỗi'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bulk Add Dialog */}
      <Dialog open={isBulkAddDialogOpen} onOpenChange={setIsBulkAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm nhanh nhiều lỗi</DialogTitle>
            <DialogDescription>
              Thêm cùng một lỗi cho nhiều học sinh
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBulkAddSubmit}>
            <div className="space-y-4 py-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              <div className="space-y-2">
                <Label>Chọn học sinh (có thể chọn nhiều)</Label>
                <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-1">
                  {students.map(s => (
                    <label key={s.id} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bulkStudents.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBulkStudents([...bulkStudents, s.id]);
                          } else {
                            setBulkStudents(bulkStudents.filter(id => id !== s.id));
                          }
                        }}
                        className="rounded"
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
                <p className="text-sm text-gray-500">
                  Đã chọn: {bulkStudents.length} học sinh
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tuần</Label>
                  <Input
                    type="number"
                    min={1}
                    max={52}
                    value={formData.week}
                    onChange={(e) => setFormData({...formData, week: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Thứ</Label>
                  <Select 
                    value={formData.day} 
                    onValueChange={(v) => setFormData({...formData, day: v as DayOfWeek})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map(d => (
                        <SelectItem key={d} value={d}>{translateDay(d)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mức độ</Label>
                <Select 
                  value={formData.severity} 
                  onValueChange={(v) => setFormData({...formData, severity: v as ViolationSeverity})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {severities.map(s => (
                      <SelectItem key={s} value={s}>{translateSeverity(s)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nội dung lỗi</Label>
                <Input
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  placeholder="Nhập nội dung lỗi..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsBulkAddDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang thêm...' : `Thêm ${bulkStudents.length} lỗi`}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sửa lỗi vi phạm</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit}>
            <div className="space-y-4 py-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              <div className="space-y-2">
                <Label>Học sinh</Label>
                <Select 
                  value={formData.student_id} 
                  onValueChange={(v) => setFormData({...formData, student_id: v})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn học sinh" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tuần</Label>
                  <Input
                    type="number"
                    min={1}
                    max={52}
                    value={formData.week}
                    onChange={(e) => setFormData({...formData, week: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Thứ</Label>
                  <Select 
                    value={formData.day} 
                    onValueChange={(v) => setFormData({...formData, day: v as DayOfWeek})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map(d => (
                        <SelectItem key={d} value={d}>{translateDay(d)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mức độ</Label>
                <Select 
                  value={formData.severity} 
                  onValueChange={(v) => setFormData({...formData, severity: v as ViolationSeverity})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {severities.map(s => (
                      <SelectItem key={s} value={s}>{translateSeverity(s)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nội dung lỗi</Label>
                <Input
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa lỗi vi phạm này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700">
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
