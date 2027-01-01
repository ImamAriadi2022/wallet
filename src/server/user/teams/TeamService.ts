import { TeamRepository } from "@/server/user/teams/TeamRepository";
import { TeamMemberRepository } from "@/server/user/teams/TeamMemberRepository";
import { FeatureAccessService } from "@/server/admin/system/FeatureAccessService";
import { AuditLogService } from "@/server/admin/audit/AuditLogService";
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class TeamService {
  private repository: TeamRepository;
  private memberRepo: TeamMemberRepository;
  private featureAccess: FeatureAccessService;
  private auditLog: AuditLogService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new TeamRepository();
    this.memberRepo = new TeamMemberRepository();
    this.featureAccess = new FeatureAccessService();
    this.auditLog = new AuditLogService();
    this.analytics = new AnalyticsTrackingService();
  }

  private mapTeamToFrontend(team: any) {
    if (!team) return null;
    return {
      id: team.id,
      name: team.name,
      description: team.description || '',
      inviteCode: team.inviteCode,
      ownerId: team.ownerId,
      projects: team.projects ? team.projects.map((p: any) => p.id) : [],
      tasks: team.tasks ? team.tasks.map((t: any) => t.id) : [],
      members: team.members ? team.members.map((m: any) => {
        let role: "Owner" | "Admin" | "Member" | "Viewer" = "Member";
        if (m.role === 'OWNER') role = 'Owner';
        else if (m.role === 'ADMIN') role = 'Admin';
        else if (m.role === 'VIEWER') role = 'Viewer';

        return {
          id: m.id,
          userId: m.userId,
          name: m.user?.name || m.user?.username || 'Member',
          avatar: m.user?.avatar || (m.user?.name || m.user?.username || 'M').slice(0, 1).toUpperCase(),
          role,
        };
      }) : [],
      files: team.files ? team.files.map((f: any) => ({
        id: f.id,
        name: f.name,
        size: f.size,
        uploader: f.user?.name || f.user?.username || 'Member',
        uploaderId: f.userId,
        date: new Date(f.createdAt).toISOString().split('T')[0],
      })) : [],
    };
  }

  async getAll(userId: string) {
    const owned = await this.repository.findByOwnerId(userId);
    const memberships = await this.memberRepo.findByUserId(userId);
    const joined = memberships.filter(m => m.team.isActive).map(m => m.team);
    const seen = new Set<string>();
    const list = [...owned, ...joined].filter(t => { if (seen.has(t.id)) return false; seen.add(t.id); return true; });
    return list.map(t => this.mapTeamToFrontend(t));
  }

  async getById(id: string, userId: string) {
    const team = await this.repository.findByIdWithMembers(id);
    if (!team) return null;
    const isMember = team.members.some(m => m.userId === userId) || team.ownerId === userId;
    if (!isMember) throw new AppError(403, 'Access denied');
    return this.mapTeamToFrontend(team);
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceTeamLimit(userId);
    const inviteCode = this.repository.generateInviteCode();
    const createdTeam = await prisma.$transaction(async (tx) => {
      const team = await tx.team.create({ data: { ownerId: userId, ...data, inviteCode } });
      await tx.teamMember.create({ data: { teamId: team.id, userId, role: 'OWNER' } });
      await this.auditLog.log({ userId, action: 'TEAM_CREATED', resource: 'Team', resourceId: team.id, metadata: { name: team.name } });
      await this.analytics.trackUserEvent(userId, 'TEAM_CREATED', 'TEAM', { teamId: team.id, name: team.name });
      return team;
    });
    const fullTeam = await this.repository.findByIdWithMembers(createdTeam.id);
    return this.mapTeamToFrontend(fullTeam);
  }

  async update(id: string, userId: string, data: any) {
    const team = await this.repository.findUnique({ where: { id } });
    if (!team) return null;
    if (team.ownerId !== userId) throw new AppError(403, 'Only owner can update team');
    await this.repository.update(id, data);
    const fullTeam = await this.repository.findByIdWithMembers(id);
    return this.mapTeamToFrontend(fullTeam);
  }

  async delete(id: string, userId: string) {
    const team = await this.repository.findUnique({ where: { id } });
    if (!team) return null;
    if (team.ownerId !== userId) throw new AppError(403, 'Only owner can delete team');
    return this.repository.delete(id);
  }

  async join(userId: string, inviteCode: string) {
    const team = await this.repository.findByInviteCode(inviteCode);
    if (!team) throw new AppError(404, 'Invalid invite code');
    if (!team.isActive) throw new AppError(400, 'Team is not active');
    const existing = await this.memberRepo.findMembership(team.id, userId);
    if (existing) throw new AppError(409, 'Already a member');
    const membership = await prisma.teamMember.create({ data: { teamId: team.id, userId, role: 'MEMBER' } });
    await this.auditLog.log({ userId, action: 'TEAM_JOINED', resource: 'Team', resourceId: team.id, metadata: { teamName: team.name } });
    await this.analytics.trackUserEvent(userId, 'TEAM_JOINED', 'TEAM', { teamId: team.id, teamName: team.name });
    return membership;
  }

  async leave(id: string, userId: string) {
    const membership = await this.memberRepo.findMembership(id, userId);
    if (!membership) throw new AppError(404, 'Not a member');
    const team = await this.repository.findUnique({ where: { id } });
    if (team?.ownerId === userId) throw new AppError(400, 'Owner cannot leave. Transfer ownership first.');
    await this.auditLog.log({ userId, action: 'TEAM_LEFT', resource: 'Team', resourceId: id, metadata: { teamName: team?.name } });
    return this.memberRepo.delete(membership.id);
  }

  async addMember(id: string, userId: string, newUserId: string, role: string) {
    const team = await this.repository.findUnique({ where: { id } });
    if (!team) throw new AppError(404, 'Team not found');
    const membership = await this.memberRepo.findMembership(id, userId);
    if (!membership || (membership.role !== 'OWNER' && membership.role !== 'ADMIN')) {
      throw new AppError(403, 'Only OWNER or ADMIN can add members');
    }
    const existing = await this.memberRepo.findMembership(id, newUserId);
    if (existing) throw new AppError(409, 'User is already a member');
    return prisma.teamMember.create({ data: { teamId: id, userId: newUserId, role } });
  }

  async updateMember(id: string, memberId: string, userId: string, data: any) {
    const team = await this.repository.findUnique({ where: { id } });
    if (!team) throw new AppError(404, 'Team not found');
    const membership = await this.memberRepo.findMembership(id, userId);
    if (!membership || membership.role !== 'OWNER') throw new AppError(403, 'Only OWNER can change roles');
    if (data.role === 'OWNER') throw new AppError(400, 'Cannot set OWNER role');
    return this.memberRepo.update(memberId, data);
  }

  async removeMember(id: string, memberId: string, userId: string) {
    const team = await this.repository.findUnique({ where: { id } });
    if (!team) throw new AppError(404, 'Team not found');
    const membership = await this.memberRepo.findMembership(id, userId);
    if (!membership || (membership.role !== 'OWNER' && membership.role !== 'ADMIN')) {
      throw new AppError(403, 'Only OWNER or ADMIN can remove members');
    }
    const targetMember = await this.memberRepo.findUnique({ where: { id: memberId } });
    if (!targetMember) throw new AppError(404, 'Member not found');
    if (targetMember.role === 'OWNER') throw new AppError(400, 'Cannot remove the owner');
    return this.memberRepo.delete(memberId);
  }
}
