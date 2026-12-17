import type { SectionId, TopicChallenge } from '../types/tcf';
import { CO_TOPICS } from './topics_co';
import { CE_TOPICS } from './topics_ce';
import { EE_TOPICS } from './topics_ee';
import { EO_TOPICS } from './topics_eo';

export const TOPICS_BY_SECTION: Record<SectionId, TopicChallenge[]> = {
  CO: CO_TOPICS,
  CE: CE_TOPICS,
  EE: EE_TOPICS,
  EO: EO_TOPICS,
};

export const ALL_TOPICS: TopicChallenge[] = [
  ...CO_TOPICS,
  ...CE_TOPICS,
  ...EE_TOPICS,
  ...EO_TOPICS,
];

export function findTopicById(topicId?: string): TopicChallenge | undefined {
  if (!topicId) return undefined;
  return ALL_TOPICS.find((t) => t.id === topicId);
}
