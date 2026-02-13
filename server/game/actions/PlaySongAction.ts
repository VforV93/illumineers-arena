import { AbilityRestriction, PlayType } from '../core/Constants';
import { PlayActionAction } from './PlayActionAction';


export class PlaySongAction extends PlayActionAction {
    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (
            (this.playType === PlayType.PlayFromHandSing || this.playType === PlayType.PlayFromHandSingTogether) &&
            context.player.hasRestriction(AbilityRestriction.Sing, context)
        ) {
            return 'restriction';
        }

        return super.meetsRequirements(context, ignoredRequirements);
    }
}