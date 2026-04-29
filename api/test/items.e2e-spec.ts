import 'reflect-metadata';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Items API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /items returns the full list with total', async () => {
    const res = await request(app.getHttpServer()).get('/items').expect(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.total).toBe(res.body.data.length);
  });

  it('GET /items?active=true returns only active items', async () => {
    const res = await request(app.getHttpServer()).get('/items?active=true').expect(200);
    expect(res.body.data.every((item: { active: boolean }) => item.active)).toBe(true);
  });

  it('GET /items?search=alp returns Alpha', async () => {
    const res = await request(app.getHttpServer()).get('/items?search=alp').expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe('Alpha');
  });

  it('GET /items rejects unknown sortBy with 400', async () => {
    const res = await request(app.getHttpServer()).get('/items?sortBy=banana').expect(400);
    expect(res.body.message).toEqual(expect.arrayContaining([expect.stringMatching(/sortBy/)]));
  });

  it('GET /items rejects unknown active with 400', async () => {
    await request(app.getHttpServer()).get('/items?active=maybe').expect(400);
  });

  it('GET /items rejects unknown query parameters with 400', async () => {
    await request(app.getHttpServer()).get('/items?unknown=x').expect(400);
  });

  it('GET /items/categories returns sorted unique categories', async () => {
    const res = await request(app.getHttpServer()).get('/items/categories').expect(200);
    expect(res.body.data).toEqual(['core', 'growth', 'ops']);
  });

  it('GET /health returns ok', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });
});
