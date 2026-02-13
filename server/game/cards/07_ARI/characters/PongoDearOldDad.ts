import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PongoDearOldDad extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '29_ARI',
            internalName: 'pongo_dear old dad',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FOUND YOU, YOU LITTLE RASCAL] At the start of your turn, look at the cards in your inkwell. You may play a Puppy character from there for free.',
            optional: true,
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Inkwell,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Puppy),
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free }
                })
            }
        });
    }
}
