import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageModificationType, DamagePreventionScope, EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RapunzelReadyForAdventure extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '3_WHI',
            internalName: 'rapunzel_ready for adventure',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ACT OF KINDNESS] Whenever one of your characters is chosen for Support, until the start of your next turn, the next time they would be dealt damage they take no damage instead.',
            when: {
                [EventName.OnSupportChosen]: (event, context) =>
                    event.supportedCharacter?.owner === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.event.supportedCharacter,
                targetPlayer: context.source.owner,
                effect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                    title: '[ACT OF KINDNESS] The next time this character would be dealt damage, they take no damage instead.',
                    type: AbilityType.DamageModification,
                    modificationType: DamageModificationType.PreventAll,
                    damagePreventionScope: DamagePreventionScope.Dealt,
                    limit: this.game.abilityLimit.perRound(1),
                }),
            })),
        });
    }
}
