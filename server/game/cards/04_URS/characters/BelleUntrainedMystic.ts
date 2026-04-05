import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BelleUntrainedMystic extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '37_URS',
            internalName: 'belle_untrained mystic',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HERE NOW, DON\'T DO THAT] When you play this character, move up to 1 damage counter from chosen character to chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const targetResolver = new CardTargetResolver('damageTarget', {
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character
                    });
                    return targetResolver.hasLegalTarget(context);
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter(),
                    amountToDistribute: 1,
                    controller: WildcardRelativePlayer.Any,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counter to chosen opposing character.',
                ifYouDoCondition: () => (ifYouDoContext.events[0]?.totalDistributed ?? 0) > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter({ type: DamageCounterType.Move, amount: ifYouDoContext.events[0]?.totalDistributed ?? 0 })
                }
            })
        });
    }
}
