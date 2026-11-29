import { CreateInvite } from "./dto/create-invite.dto";
import { RegisterViaInviteDto } from "./dto/register-via-invite.dto";
import { ActiveUserData } from "@/common/interfaces/active-user.interface";
import { Role } from "@/generated/prisma/client";
import {
  BadRequestException,
  ConflictException,
  GoneException,
  NotFoundException,
} from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { PrismaService } from "@/common/prisma/prisma.service";
import { UsersService } from "../users/users.service";
import { ConfigService } from "@nestjs/config";
import { MembersService } from "../organization/members/members.service";
import { InviteService } from "./invite.service";

describe("InviteService", () => {
  let inviteService: InviteService;

  const prismaMock = {
    inviteToken: {
      findUnique: jest.fn(),
    },
  };
  const userMock = {
    findById: jest.fn(),
    findByEmail: jest.fn(),
  };

  beforeEach(async () => {
    // Clear the previous test's calls and fake response.
    prismaMock.inviteToken.findUnique.mockReset();
    userMock.findById.mockReset();
    userMock.findByEmail.mockReset();

    const moduleRef = await Test.createTestingModule({
      providers: [
        InviteService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: UsersService, useValue: userMock },
        { provide: ConfigService, useValue: {} },
        { provide: MembersService, useValue: {} },
      ],
    }).compile();

    inviteService = moduleRef.get(InviteService);
  });
  describe("validateToken", () => {
    it("rejects an unknown token", async () => {
      prismaMock.inviteToken.findUnique.mockResolvedValue(null);

      await expect(
        inviteService.validateToken("unknown-token")
      ).rejects.toThrow(NotFoundException);
    });

    it("rejects an expired token", async () => {
      prismaMock.inviteToken.findUnique.mockResolvedValue({
        expiresAt: new Date("2000-01-01T00:00:00Z"),
        used: false,
      });

      await expect(
        inviteService.validateToken("expired-token")
      ).rejects.toThrow(GoneException);
    });
    it("reject used token", async () => {
      prismaMock.inviteToken.findUnique.mockResolvedValue({
        expiresAt: new Date("2027-01-01T00:00:00Z"),
        used: true,
      });
      await expect(inviteService.validateToken("used-token")).rejects.toThrow(
        ConflictException
      );
    });
  });
  describe("createInvite", () => {
    it("rejects when the current user does not exist", async () => {
      // Arrange: prepare the inputs and database response.
      const input: CreateInvite = {
        inviteEmail: "engineer@example.com",
        teamId: "550e8400-e29b-41d4-a716-446655440000",
        expiresIn: 72,
      };
      const activeUser: ActiveUserData = {
        sub: "missing-user-id",
        role: Role.SRE,
      };

      userMock.findById.mockResolvedValue(null);

      // Act + Assert.
      await expect(
        inviteService.createInvite(input, activeUser)
      ).rejects.toThrow(NotFoundException);
    });
    it("rejects when sre have the same email as the invite", async () => {
      // Arrange: prepare the inputs and database response.
      const input: CreateInvite = {
        inviteEmail: "sre@example.com",
        teamId: "550e8400-e29b-41d4-a716-446655440000",
        expiresIn: 72,
      };
      const activeUser: ActiveUserData = {
        sub: "missing-user-id",
        role: Role.SRE,
      };

      userMock.findById.mockResolvedValue({
        email: "sre@example.com",
      });

      // Act + Assert.
      await expect(
        inviteService.createInvite(input, activeUser)
      ).rejects.toThrow(BadRequestException);
    });
  });
  describe("register", () => {
    it("rejects when the email is already registered", async () => {
      // Arrange: an invitation that is valid and unused.
      prismaMock.inviteToken.findUnique.mockResolvedValue({
        id: "invite-id",
        email: "engineer@example.com",
        teamId: "team-id",
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        used: false,
      });

      // A user already exists with the invitation's email.
      userMock.findByEmail.mockResolvedValue({
        id: "existing-user-id",
        email: "engineer@example.com",
      });

      const input = new RegisterViaInviteDto();
      input.token = "valid-token";

      // Act + Assert.
      await expect(inviteService.register(input)).rejects.toThrow(
        ConflictException
      );

      expect(userMock.findByEmail).toHaveBeenCalledWith("engineer@example.com");
    });
  });
});
