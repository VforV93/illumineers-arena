import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, ZoneName } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JohnSilverShipsCook extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '181_AZS',
            internalName: 'john silver_ship\'s cook',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HUNK OF HARDWARE] When you play this character, chosen character can\'t challenge during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen character can\'t challenge during their next turn.',
                    when: {
                        onBeginRound: (event, context) => {
                            return context.game.actionPhaseActivePlayer === context.ongoingEffect.target[0].owner;
                        }
                    },
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
                    })
                }))
            }
        });
    }
}