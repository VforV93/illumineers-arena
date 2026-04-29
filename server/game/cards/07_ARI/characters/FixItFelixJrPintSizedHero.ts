import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class FixItFelixJrPintSizedHero extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '22_ARI',
            internalName: 'fix-it felix, jr._pint-sized hero',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LET\'S GET TO WORK] Whenever you return a Racer character card from your discard to your hand, you may ready chosen Racer character. They can\'t quest for the rest of this turn.',
            when: {
                onCardMoved: (event, context) =>
                    event.player === context.source.owner &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Racer) &&
                    event.destination === ZoneName.Hand &&
                    event.originalZone === ZoneName.Discard
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Racer),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                    })
                ])
            }
        });
    }
}
