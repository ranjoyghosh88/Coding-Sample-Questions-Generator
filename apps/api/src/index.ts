import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { SupportedLanguage, generateSample } from '@shared/utils';
import { z } from 'zod';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

const app = express();
app.use(express.json({ limit: '200kb' }));
app.use(cors({ origin: '*'}));
app.use(helmet());
app.use(morgan('tiny'));

const PORT = Number(process.env.PORT || 4001);
const DDB_TABLE = process.env.DDB_TABLE;
const REGION = process.env.AWS_REGION || 'ap-south-1';

let ddb: DynamoDBDocumentClient | null = null;
if (DDB_TABLE) {
  ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }));
  console.log('DynamoDB persistence enabled for table:', DDB_TABLE);
} else {
  console.log('DynamoDB not configured, using in-memory history');
}

type HistoryItem = ReturnType<typeof generateSample> & { userId: string };

const memStore: Record<string, HistoryItem[]> = {};

app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/languages', (_req, res) => {
  res.json({ languages: SupportedLanguage.options });
});

const GenBody = z.object({ language: SupportedLanguage, userId: z.string().default('demo') });

app.post('/generate', async (req, res) => {
  const parsed = GenBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const { language, userId } = parsed.data;

  const sample = generateSample(language);
  const item: HistoryItem = { ...sample, userId };

  if (ddb && DDB_TABLE) {
    await ddb.send(new PutCommand({
      TableName: DDB_TABLE,
      Item: { 
        userId,
        createdAt: item.createdAt,
        payload: item
      }
    }));
  } else {
    memStore[userId] ||= [];
    memStore[userId].push(item);
  }

  res.json(item);
});

const HistQuery = z.object({ userId: z.string().default('demo') });

app.get('/history', async (req, res) => {
  const parsed = HistQuery.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const { userId } = parsed.data;

  if (ddb && DDB_TABLE) {
    const out = await ddb.send(new QueryCommand({
      TableName: DDB_TABLE,
      KeyConditionExpression: 'userId = :u',
      ExpressionAttributeValues: { ':u': userId },
      ScanIndexForward: false
    }));
    const items = (out.Items || []).map(x => x.payload);
    return res.json({ items });
  } else {
    const items = memStore[userId] || [];
    return res.json({ items: items.slice().reverse() });
  }
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
