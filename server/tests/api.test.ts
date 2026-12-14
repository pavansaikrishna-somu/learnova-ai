import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { clearMemoryStore } from '../src/repositories/dataStore';

const app = createApp();

describe('Learnova AI Backend API — Full Endpoint Suite', () => {
  beforeEach(() => {
    clearMemoryStore();
  });

  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('learnova-api');
  });

  it('handles auth lifecycle: register, duplicate rejection, login, me, logout', async () => {
    // 1. Validation error on weak password
    const badReg = await request(app).post('/api/auth/register').send({
      fullName: 'Maya Lin',
      email: 'maya@learnova.edu',
      password: 'weak',
      gradeOrProgram: 'Grade 12',
    });
    expect(badReg.status).toBe(400);

    // 2. Register valid student
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Maya Lin',
      email: 'maya@learnova.edu',
      password: 'Password123',
      gradeOrProgram: 'Grade 12 • STEM Track',
      targetExam: 'AP Calculus & CS',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.token).toBeTruthy();
    expect(reg.body.data.user.email).toBe('maya@learnova.edu');
    expect(reg.body.data.user).not.toHaveProperty('passwordHash');

    // 3. Duplicate email -> 409
    const dup = await request(app).post('/api/auth/register').send({
      fullName: 'Maya Lin',
      email: 'maya@learnova.edu',
      password: 'Password123',
      gradeOrProgram: 'Grade 12',
    });
    expect(dup.status).toBe(409);

    // 4. Wrong password -> 401
    const wrongPw = await request(app).post('/api/auth/login').send({
      email: 'maya@learnova.edu',
      password: 'WrongPassword1',
    });
    expect(wrongPw.status).toBe(401);

    // 5. Valid login -> 200
    const login = await request(app).post('/api/auth/login').send({
      email: 'maya@learnova.edu',
      password: 'Password123',
    });
    expect(login.status).toBe(200);
    const token = login.body.data.token as string;

    // 6. Unauthorized /me -> 401
    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);

    // 7. Authorized /me -> 200
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.fullName).toBe('Maya Lin');

    // 8. Logout -> 200
    const logout = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(logout.status).toBe(200);
  });

  it('supports seeded demo login and profile updates', async () => {
    const demo = await request(app).post('/api/auth/demo');
    expect(demo.status).toBe(200);
    expect(demo.body.data.isDemoMode).toBe(true);
    const token = demo.body.data.token as string;

    const getProf = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(getProf.status).toBe(200);
    expect(getProf.body.data.email).toBe('aarav.mehta@learnova.edu');

    const patchProf = await request(app)
      .patch('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ fullName: 'Aarav M.', dailyGoalMinutes: 120 });
    expect(patchProf.status).toBe(200);
    expect(patchProf.body.data.fullName).toBe('Aarav M.');
    expect(patchProf.body.data.dailyGoalMinutes).toBe(120);
  });

  it('supports doubts CRUD, subject auto-detection, and cross-user isolation', async () => {
    const userA = await request(app).post('/api/auth/register').send({
      fullName: 'Student A',
      email: 'a@learnova.edu',
      password: 'Password123',
      gradeOrProgram: 'B.Tech CS',
    });
    const userB = await request(app).post('/api/auth/register').send({
      fullName: 'Student B',
      email: 'b@learnova.edu',
      password: 'Password123',
      gradeOrProgram: 'B.Tech CS',
    });
    const tokenA = userA.body.data.token as string;
    const tokenB = userB.body.data.token as string;

    // Create doubt with ML keywords under autoDetectSubject
    const created = await request(app)
      .post('/api/doubts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        subject: 'mathematics',
        question: 'How does gradient descent avoid overfitting with regularization?',
        autoDetectSubject: true,
      });
    expect(created.status).toBe(201);
    expect(created.body.data.thread.subject).toBe('machine-learning');
    const threadId = created.body.data.thread.id as string;

    // Follow-up message
    const followUp = await request(app)
      .post(`/api/doubts/${threadId}/messages`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ question: 'Can you clarify learning rate warmup?' });
    expect(followUp.status).toBe(201);
    expect(followUp.body.data.thread.messages.length).toBe(4);

    // List doubts for A
    const listA = await request(app)
      .get('/api/doubts')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(listA.status).toBe(200);
    expect(listA.body.data.length).toBe(1);

    // Cross-user delete by B -> 403
    const forbiddenDel = await request(app)
      .delete(`/api/doubts/${threadId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(forbiddenDel.status).toBe(403);

    // Owner delete by A -> 200
    const delA = await request(app)
      .delete(`/api/doubts/${threadId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(delA.status).toBe(200);
  });

  it('supports Smart Notes generate, filter, star update, and delete', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Note User',
      email: 'notes@learnova.edu',
      password: 'Password123',
      gradeOrProgram: 'Grade 12',
    });
    const token = reg.body.data.token as string;

    const gen = await request(app)
      .post('/api/notes/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'First Law of Thermodynamics',
        subject: 'physics',
        format: 'cornell',
        focusLevel: 'balanced',
        sourceText:
          'Energy is conserved. Change in internal energy equals heat added minus work done by the system.',
      });
    expect(gen.status).toBe(201);
    const noteId = gen.body.data.id as string;

    const star = await request(app)
      .patch(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ isStarred: true });
    expect(star.status).toBe(200);
    expect(star.body.data.isStarred).toBe(true);

    const list = await request(app)
      .get('/api/notes?starred=true&search=Thermodynamics')
      .set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBe(1);

    const del = await request(app)
      .delete(`/api/notes/${noteId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(200);
  });

  it('supports Quiz generation (no duplicates), server-side grading, and Progress endpoints', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Quiz User',
      email: 'quiz@learnova.edu',
      password: 'Password123',
      gradeOrProgram: 'Undergraduate CS',
    });
    const token = reg.body.data.token as string;

    const sample = await request(app)
      .get('/api/quizzes/sample')
      .set('Authorization', `Bearer ${token}`);
    expect(sample.status).toBe(200);
    expect(sample.body.data.questions.length).toBe(3);

    const genQuiz = await request(app)
      .post('/api/quizzes/generate')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subject: 'machine-learning',
        topic: 'Gradient Descent & Generalization',
        difficulty: 'intermediate',
        questionCount: 5,
      });
    expect(genQuiz.status).toBe(201);
    const quiz = genQuiz.body.data;
    expect(quiz.questions.length).toBe(5);

    const prompts = new Set(quiz.questions.map((q: { prompt: string }) => q.prompt));
    expect(prompts.size).toBe(5);

    const answers: Record<string, number> = {};
    for (const q of quiz.questions) {
      answers[q.id] = q.correctIndex;
    }

    const submit = await request(app)
      .post(`/api/quizzes/${quiz.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers, timeSpentSeconds: 95 });
    expect(submit.status).toBe(201);
    expect(submit.body.data.attempt.score).toBe(5);
    expect(submit.body.data.attempt.accuracyPercent).toBe(100);

    const attempts = await request(app)
      .get('/api/quizzes/attempts')
      .set('Authorization', `Bearer ${token}`);
    expect(attempts.status).toBe(200);
    expect(attempts.body.data.length).toBe(1);

    const logStudy = await request(app)
      .post('/api/progress/study-log')
      .set('Authorization', `Bearer ${token}`)
      .send({ subject: 'machine-learning', minutes: 45 });
    expect(logStudy.status).toBe(201);
    expect(logStudy.body.data.weeklyStudyHours).toBeGreaterThan(0);

    const summary = await request(app)
      .get('/api/progress/summary')
      .set('Authorization', `Bearer ${token}`);
    expect(summary.status).toBe(200);
    expect(summary.body.data.averageQuizAccuracy).toBe(100);

    const activities = await request(app)
      .get('/api/progress/activities')
      .set('Authorization', `Bearer ${token}`);
    expect(activities.status).toBe(200);
    expect(activities.body.data.length).toBeGreaterThanOrEqual(2);

    const notFound = await request(app).get('/api/non-existent');
    expect(notFound.status).toBe(404);
  });
});

