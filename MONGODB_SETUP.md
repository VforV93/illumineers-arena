# MongoDB Migration Setup

This document explains how to set up and use MongoDB instead of DynamoDB for the Illumineers Arena project.

## Files Created/Modified

### New Files:
- `server/services/MongoDBInterfaces.ts` - MongoDB-specific interfaces
- `server/services/MongoDBInterfaceSchemas.ts` - Zod schemas for MongoDB entities
- `server/services/MongoDBService.ts` - MongoDB service implementation
- `scripts/mongo-init.js` - MongoDB initialization script
- `test/server/database/TestLocalMongoDBConnection.ts` - MongoDB connection test

### Modified Files:
- `package.json` - Replaced DynamoDB dependencies with MongoDB
- `docker-compose.yml` - Replaced DynamoDB container with MongoDB
- `server/utils/user/UserFactory.ts` - Updated import to use MongoDB interfaces

## Environment Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Add these environment variables to your `.env` file:

```bash
# MongoDB Configuration
USE_LOCAL_MONGODB=true
MONGODB_URI=mongodb://illumineers-user:illumineers-password@localhost:27017/illumineers-global
ENVIRONMENT=development
```

### 3. Start MongoDB Container
```bash
docker-compose up -d mongodb-local
```

### 4. Test Connection
```bash
npm run build-test
node build/test/server/database/TestLocalMongoDBConnection.js
```

## MongoDB Service Usage

The MongoDB service provides the same interface as the DynamoDB service:

```typescript
import { getMongoDbServiceAsync } from './services/MongoDBService';

// Get the service instance
const mongoService = await getMongoDbServiceAsync();

// Use the same methods as DynamoDB service
await mongoService.saveUserProfileAsync(userData);
await mongoService.getUserProfileAsync(userId);
await mongoService.saveDeckAsync(deckData);
// ... etc
```

## Database Structure

### Collections:
- `userProfiles` - User account information
- `oauthLinks` - OAuth provider links
- `emailLinks` - Email address links
- `decks` - User deck data

### Indexes:
- User profiles: `id` (unique), `username` (unique)
- OAuth links: `provider + providerId` (unique), `userId`
- Email links: `email` (unique), `userId`
- Decks: `id` (unique), `userId`, `deck.deckLinkID`

## Migration Notes

1. **Compatibility**: The MongoDB service maintains the same API as the DynamoDB service, so existing code should work without changes.

2. **Data Types**: MongoDB uses `_id` fields internally but maintains `id` fields for compatibility.

3. **Validation**: All data is validated using Zod schemas before being saved to MongoDB.

4. **Error Handling**: The service includes comprehensive error handling and logging.

5. **Local Development**: The setup includes a complete local MongoDB environment with Docker.

## Production Considerations

For production deployment:

1. Update `MONGODB_URI` to point to your production MongoDB instance
2. Set `USE_LOCAL_MONGODB=false` or remove the environment variable
3. Ensure proper MongoDB authentication and security settings
4. Consider MongoDB Atlas for managed MongoDB hosting

## Troubleshooting

### Connection Issues
- Ensure MongoDB container is running: `docker-compose ps`
- Check MongoDB logs: `docker-compose logs mongodb-local`
- Verify connection string format

### Authentication Issues
- Ensure the initialization script ran successfully
- Check that the user `karabast-user` was created
- Verify password matches in connection string

### Performance
- MongoDB indexes are created automatically
- Monitor query performance and add additional indexes as needed
- Consider connection pooling for high-traffic applications
