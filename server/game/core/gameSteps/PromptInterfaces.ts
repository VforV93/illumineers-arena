export enum StatefulPromptType {
    MoveDamage = 'moveDamage',
}

export type DistributePromptType = StatefulPromptType.MoveDamage;

export type IStatefulPromptResults = IDistributeAmongTargetsPromptResults;

export interface IDistributeAmongTargetsPromptResults {
    type: DistributePromptType;
    valueDistribution: {
        uuid: string;
        amount: number;
    }[];
}