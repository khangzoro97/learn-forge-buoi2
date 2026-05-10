import Resolver from '@forge/resolver';
import { registerProjectHubResolvers } from './resolvers/projectHub.js';

const resolver = new Resolver();
registerProjectHubResolvers(resolver);

export const handler = resolver.getDefinitions();
