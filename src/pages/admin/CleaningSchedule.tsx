/**
 * ============================================
 * CLEANING SCHEDULE MANAGEMENT
 * ============================================
 */

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Plus, Edit2, Trash2, Sparkles, Calendar } from 'lucide-react';
import { 
  getCleaningSchedules, 
  getStudents, 
  createCleaningSchedule, 
  updateCleaningSchedule, 
  deleteCleaningSchedule 
} from '@/lib/services';
import { translateDay, translateSession, getCurrentDayOfWeek, suggestCleaningSchedule } from '@/utils/helpers';
import type { Student, CleaningSchedule, ScheduleDay, SessionType } from '@/types';

const days: ScheduleDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'other'];
const sessions: SessionType[] = ['morning', 'afternoon', 'other'];

export function CleaningScheduleManagement() {
  const [schedules, setSchedules] = useState<CleaningSchedule[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDay, setCurrentDay] = useState<ScheduleDay>('other');
  
  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<CleaningSchedule | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    day: 'Mon' as ScheduleDay,
    session: 'morning' as SessionType,
    student_id: '',
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
    setCurrentDay(getCurrentDayOfWeek());
  }, []);

  async function loadData() {
    try {
      setIsLoading(true);
      const [schedulesData, studentsData] = await Promise.all([
        getCleaningSchedules(),
        getStudents(),
      ]);
      setSchedules(schedulesData);
      setStudents(studentsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function resetForm() {
    setFormData({
      day: 'Mon',
      session: 'morning',
      student_id: '',
    });
    setFormError('');
  }

  function handleAddClick() {
    resetForm();
    setIsAddDialogOpen(true);
  }

  function handleEditClick(schedule: CleaningSchedule) {
    setSelectedSchedule(schedule);
    setFormData({
      day: schedule.day,
      session: schedule.session,
      student_id: schedule.student_id,
    });
    setFormError('');
    setIsEditDialogOpen(true);
  }

  function handleDeleteClick(schedule: CleaningSchedule) {
    setSelectedSchedule(schedule);
    setIsDeleteDialogOpen(true);
  }

  async function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    if (!formData.student_id) {
      setFormError('Vui lòng chọn học sinh');
      return;
    }

    setIsSubmitting(true);

    try {
      await createCleaningSchedule(formData);
      await loadData();
      setIsAddDialogOpen(false);
      resetForm();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Không thể thêm lịch trực');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSchedule) return;

    setFormError('');

    if (!formData.student_id) {
      setFormError('Vui lòng chọn học sinh');
      return;
    }

    setIsSubmitting(true);

    try {
      await updateCleaningSchedule(selectedSchedule.id, formData);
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
    if (!selectedSchedule) return;

    try {
      await deleteCleaningSchedule(selectedSchedule.id);
      await loadData();
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  }

  async function handleAutoSuggest() {
    try {
      // Get all violations for suggestion logic
      const { getViolations } = await import('@/lib/services');
      const violations = await getViolations();
      
      const suggestions = suggestCleaningSchedule(students, violations);
      
      // Apply suggestions one by one
      let added = 0;
      for (const suggestion of suggestions.slice(0, 10)) {
        try {
          await createCleaningSchedule({
            day: suggestion.day as ScheduleDay,
            session: suggestion.session as SessionType,
            student_id: suggestion.student_id,
          });
          added++;
        } catch (err) {
          // Student might already have a slot
        }
      }
      
      await loadData();
      alert(`Đã tạo ${added} lịch trực tự động!`);
    } catch (error) {
      alert('Lỗi khi tạo lịch tự động');
    }
  }

  // Group schedules by day
  const schedulesByDay = days.map(day => ({
    day,
    schedules: schedules.filter(s => s.day === day),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Lịch trực nhật
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Quản lý lịch trực nhật của lớp
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleAutoSuggest}>
            <Sparkles className="h-4 w-4 mr-2" />
            Gợi ý tự động
          </Button>
          <Button onClick={handleAddClick}>
            <Plus className="h-4 w-4 mr-2" />
            Thêm lịch trực
          </Button>
        </div>
      </div>

      {/* Today's Highlight */}
      {currentDay !== 'other' && (
        <Card className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Calendar className="h-5 w-5 mr-2" />
              Hôm nay - {translateDay(currentDay)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {schedules.filter(s => s.day === currentDay).length === 0 ? (
              <p>Không có lịch trực hôm nay</p>
            ) : (
              <div className="space-y-2">
                {schedules
                  .filter(s => s.day === currentDay)
                  .map(s => (
                    <div key={s.id} className="flex items-center space-x-2">
                      <Badge variant="secondary" className="bg-white/20 text-white">
                        {translateSession(s.session)}
                      </Badge>
                      <span>{s.student?.name}</span>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Schedule Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {schedulesByDay.map(({ day, schedules: daySchedules }) => (
            <Card key={day} className={day === currentDay ? 'ring-2 ring-blue-500' : ''}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>{translateDay(day)}</span>
                  {day === currentDay && (
                    <Badge className="bg-blue-500">Hôm nay</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {daySchedules.length === 0 ? (
                  <p className="text-gray-400 text-center py-4">Chưa có lịch trực</p>
                ) : (
                  <div className="space-y-2">
                    {daySchedules.map(schedule => (
                      <div
                        key={schedule.id}
                        className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">
                            {translateSession(schedule.session)}
                          </Badge>
                          <span className="font-medium">{schedule.student?.name}</span>
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditClick(schedule)}
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(schedule)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thêm lịch trực</DialogTitle>
            <DialogDescription>
              Thêm học sinh vào lịch trực nhật
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit}>
            <div className="space-y-4 py-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Thứ</Label>
                  <Select 
                    value={formData.day} 
                    onValueChange={(v) => setFormData({...formData, day: v as ScheduleDay})}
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
                <div className="space-y-2">
                  <Label>Buổi</Label>
                  <Select 
                    value={formData.session} 
                    onValueChange={(v) => setFormData({...formData, session: v as SessionType})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sessions.map(s => (
                        <SelectItem key={s} value={s}>{translateSession(s)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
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
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Đang thêm...' : 'Thêm lịch trực'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sửa lịch trực</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit}>
            <div className="space-y-4 py-4">
              {formError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Thứ</Label>
                  <Select 
                    value={formData.day} 
                    onValueChange={(v) => setFormData({...formData, day: v as ScheduleDay})}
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
                <div className="space-y-2">
                  <Label>Buổi</Label>
                  <Select 
                    value={formData.session} 
                    onValueChange={(v) => setFormData({...formData, session: v as SessionType})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sessions.map(s => (
                        <SelectItem key={s} value={s}>{translateSession(s)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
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
              Bạn có chắc chắn muốn xóa lịch trực này?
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
