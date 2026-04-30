import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { AbilityRestriction, GainLoreType, WildcardRelativePlayer } from '../../../core/Constants';

// rules_text: DANGER REVEALED At the start of your turn, if an opposing character has damage, gain 1 lore. TRAPPED! Damage counters can't be removed.
// flavor_text: Tío Bruno! What's happening to him? We have to help! —Mirabel

export default class VisionSlab extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '100_URS',
            internalName: 'vision slab',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[DANGER REVEALED] At the start of your turn, if an opposing character has damage, gain 1 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.getPlayCharacters().some((c) => c.damage > 0),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });

        registrar.addConstantAbility({
            title: '[TRAPPED!] Damage counters can\'t be removed.',
            matchTarget: (card) => card.isCharacter() || card.isLocation(),
            targetController: WildcardRelativePlayer.Any,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeHealed })
        });
    }
}
