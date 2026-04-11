/**
 * ============================================
 * STUDENT RANKING VIEW
 * ============================================
 */

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Medal, Award, Users } from 'lucide-react';
import { getStudentRankings } from '@/lib/services';
import { getConductGrade } from '@/utils/helpers';
import type { Student } from '@/types';

interface RankingItem {
  student: Student;
  violationCount: number;
  conductScore: number;
  rank: number;
}

export function StudentRanking() {
  const [rankings, setRankings] = useState<RankingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRankings();
  }, []);

  async function loadRankings() {
    try {
      setIsLoading(true);
      const data = await getStudentRankings();
      
      // Calculate conduct scores and add rank
      const rankingsWithScore = data.map((item, index) => ({
        ...item,
        conductScore: 10 - item.violationCount * 0.5, // Simplified calculation
        rank: index + 1,
      }));
      
      setRankings(rankingsWithScore);
    } catch (error) {
      console.error('Error loading rankings:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function getRankIcon(rank: number) {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Medal className="h-6 w-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center font-bold text-gray-500">{rank}</span>;
    }
  }

  function getRankStyle(rank: number) {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-yellow-200';
      case 2:
        return 'bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 border-gray-200';
      case 3:
        return 'bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-200';
      default:
        return 'bg-white dark:bg-gray-800';
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Bảng xếp hạng
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          Xếp hạng học sinh theo thành tích (ít lỗi nhất xếp cao nhất)
        </p>
      </div>

      {/* Top 3 Podium */}
      {rankings.length >= 3 && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {/* 2nd Place */}
          <div className="flex flex-col items-center justify-end order-1">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center mb-2 shadow-lg">
              <Avatar className="w-16 h-16">
                <AvatarImage src={rankings[1].student.avatar_url} />
                <AvatarFallback className="bg-gray-500 text-white text-xl">
                  {rankings[1].student.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <p className="font-semibold text-center text-sm line-clamp-1">{rankings[1].student.name}</p>
            <Badge variant="secondary" className="mt-1">{rankings[1].violationCount} lỗi</Badge>
            <div className="w-full h-24 bg-gray-200 dark:bg-gray-700 rounded-t-lg mt-2 flex items-center justify-center">
              <Medal className="h-8 w-8 text-gray-400" />
            </div>
          </div>

          {/* 1st Place */}
          <div className="flex flex-col items-center justify-end order-2">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center mb-2 shadow-lg ring-4 ring-yellow-200">
              <Avatar className="w-20 h-20">
                <AvatarImage src={rankings[0].student.avatar_url} />
                <AvatarFallback className="bg-yellow-500 text-white text-2xl">
                  {rankings[0].student.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <p className="font-bold text-center">{rankings[0].student.name}</p>
            <Badge className="mt-1 bg-yellow-500 text-white">{rankings[0].violationCount} lỗi</Badge>
            <div className="w-full h-32 bg-yellow-100 dark:bg-yellow-900/30 rounded-t-lg mt-2 flex items-center justify-center">
              <Trophy className="h-10 w-10 text-yellow-500" />
            </div>
          </div>

          {/* 3rd Place */}
          <div className="flex flex-col items-center justify-end order-3">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mb-2 shadow-lg">
              <Avatar className="w-16 h-16">
                <AvatarImage src={rankings[2].student.avatar_url} />
                <AvatarFallback className="bg-amber-600 text-white text-xl">
                  {rankings[2].student.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <p className="font-semibold text-center text-sm line-clamp-1">{rankings[2].student.name}</p>
            <Badge variant="secondary" className="mt-1">{rankings[2].violationCount} lỗi</Badge>
            <div className="w-full h-16 bg-amber-100 dark:bg-amber-900/30 rounded-t-lg mt-2 flex items-center justify-center">
              <Medal className="h-8 w-8 text-amber-600" />
            </div>
          </div>
        </div>
      )}

      {/* Full Ranking List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Bảng xếp hạng đầy đủ
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {rankings.map((item) => {
              const conductGrade = getConductGrade(item.conductScore);
              
              return (
                <div
                  key={item.student.id}
                  className={`flex items-center p-3 rounded-lg border ${getRankStyle(item.rank)}`}
                >
                  {/* Rank */}
                  <div className="flex-shrink-0 w-10 flex justify-center">
                    {getRankIcon(item.rank)}
                  </div>

                  {/* Avatar */}
                  <Avatar className="h-10 w-10 mx-3">
                    <AvatarImage src={item.student.avatar_url} />
                    <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                      {item.student.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {item.student.name}
                    </p>
                    <div className="flex items-center space-x-2 text-sm">
                      <span className={`${conductGrade.color}`}>
                        {conductGrade.grade}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">
                        {item.conductScore.toFixed(1)} điểm
                      </span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="text-right">
                    <p className={`font-bold ${
                      item.violationCount === 0 
                        ? 'text-green-600' 
                        : item.violationCount <= 2 
                          ? 'text-yellow-600' 
                          : 'text-red-600'
                    }`}>
                      {item.violationCount} lỗi
                    </p>
                    <p className="text-xs text-gray-400">
                      Hạng {item.rank}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
        <div className="flex items-center space-x-2">
          <Trophy className="h-4 w-4 text-yellow-500" />
          <span>Top 1</span>
        </div>
        <div className="flex items-center space-x-2">
          <Medal className="h-4 w-4 text-gray-400" />
          <span>Top 2</span>
        </div>
        <div className="flex items-center space-x-2">
          <Medal className="h-4 w-4 text-amber-600" />
          <span>Top 3</span>
        </div>
        <div className="flex items-center space-x-2">
          <Award className="h-4 w-4 text-green-500" />
          <span>Không lỗi</span>
        </div>
      </div>
    </div>
  );
}
