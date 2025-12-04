import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

export default class BelleAccomplishedMystic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '36_URS',
            internalName: 'belle_accomplished mystic',
        };
    }

    public override setupCardAbilities() {
        this.addWhenPlayedAbility({
            title: '[ENHANCED HEALING] When you play this character, move up to 3 damage counters from chosen character to chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    // Check if there are opposing characters that could receive damage
                    const opposingCharacters = context.player.opponent.getPlayCharacters();
                    return opposingCharacters.length > 0;
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card, context) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 3,
                    controller: WildcardRelativePlayer.Any,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counters to chosen opposing character.',
                thenCondition: () => ifYouDoContext.events[0].totalDistributed > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter({ type: DamageCounterType.Move, amount: ifYouDoContext.events[0].totalDistributed })
                }
            })
        });
    }
}