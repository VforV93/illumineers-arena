import type { AbilityContext } from '../core/ability/AbilityContext';
import type { IShiftPlayActionProperties, PlayCardContext } from '../core/ability/PlayCardAction';
import type { Card } from '../core/card/Card';
import type { CharacterCard } from '../core/card/CharacterCard';
import type Game from '../core/Game';
import { putIntoPlayShift } from '../gameSystems/GameSystemLibrary';
import { PutIntoPlayShiftSystem } from '../gameSystems/PutIntoPlayShiftSystem';
import { PlayCharacterAction } from './PlayCharacterAction';
import * as Contract from '../core/utils/Contract';
import { AbilityRestriction, RelativePlayer } from '../core/Constants';

export class PlayShiftCharacterAction extends PlayCharacterAction {
    public constructor(game: Game, card: Card, properties: IShiftPlayActionProperties) {
        super(game, card,
            {
                ...properties,
                targetResolver: {
                    activePromptTitle: `Shift ${card.title} to`,
                    cardCondition: (card, context) => (
                        properties.attachTargetCondition
                            ? properties.attachTargetCondition(card, context)
                            : true
                    ),
                    immediateEffect: putIntoPlayShift<AbilityContext<CharacterCard>>((context) => ({ shiftingCharacter: context.source })),
                    controller: RelativePlayer.Self,
                }
            }
        );
    }

    public override executeHandler(context: PlayCardContext) {
        Contract.assertTrue(context.source.isCharacter());
        Contract.assertTrue(context.source.canBeInPlay());

        const events = [
            new PutIntoPlayShiftSystem({
                shiftingCharacter: context.source, // Aladin Heroic Outlaw - shifter
                target: context.target  // Aladin Street Rat - shifted
            }).generateEvent(context),
            this.generateOnPlayEvent(context, { attachTarget: context.target })
        ];

        context.game.openEventWindow(events);
    }

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (
            context.player.hasRestriction(AbilityRestriction.PutIntoPlayShift, context) ||
            context.player.hasRestriction(AbilityRestriction.PutIntoPlay, context)
        ) {
            return 'restriction';
        }

        if (!this.hasSomeLegalTarget(context)) {
            return 'attachTarget';
        }

        return super.meetsRequirements(context, ignoredRequirements);
    }

    public override displayMessage(context: AbilityContext) {
        const playTypeDescription = '';
        context.game.addMessage('{0} plays {1}{2}, shifting it to {3}', context.player, context.source, playTypeDescription, context.target);
    }
}