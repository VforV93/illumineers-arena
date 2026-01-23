import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DrHamstervielInfamousScientist extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '186_WSP',
            internalName: 'dr. hamsterviel_infamous scientist'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[CONTROLLED VARIABLES] For each Alien character card in your discard, you pay 1 <INK_COST> less to play this character.',
            amount: (_card, player) => player.discardZone.getCards({ subtype: Subtype.Alien }).length
        });

        registrar.addWhenPlayedAbility({
            title: '[AWESTRUCK] When you play this character, chosen opposing character can\'t challenge during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen opposing character can\'t challenge during their next turn.',
                    when: {
                        onBeginRound: (event, context) => {
                            return context.game.actionPhaseActivePlayer === context.ongoingEffect.target[0].owner;
                        }
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.Attack
                        })
                    })
                }))
            }
        });
    }
}
