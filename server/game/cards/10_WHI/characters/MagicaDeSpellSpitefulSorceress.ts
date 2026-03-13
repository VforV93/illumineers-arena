import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { CardTargetResolver } from '../../../core/ability/abilityTargets/CardTargetResolver';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MYSTICAL MANIPULATION Whenever you put a card under one of your characters or locations, you may move 1 damage counter from chosen character to chosen opposing character.

export default class MagicaDeSpellSpitefulSorceress extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '52_WHI',
            internalName: 'magica de spell_spiteful sorceress',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MYSTICAL MANIPULATION] Whenever you put a card under one of your characters or locations, you may move 1 damage counter from chosen character to chosen opposing character.',
            when: {
                onPutCardUnder: (event, context) =>
                    event.card.controller === context.source.owner &&
                    (event.card.isCharacter() || event.card.isLocation()),
            },
            // optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const targetResolver = new CardTargetResolver('damageTarget', {
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                    });

                    return targetResolver.hasLegalTarget(context);
                },
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    amountToDistribute: 1,
                    controller: WildcardRelativePlayer.Any,
                    canChooseNoTargets: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
            ifYouDo: (ifYouDoContext) => ({
                title: 'Move the damage counters to chosen opposing character.',
                thenCondition: () => ifYouDoContext.events[0].totalDistributed > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damageCounter({
                        type: DamageCounterType.Move,
                        amount: ifYouDoContext.events[0].totalDistributed,
                    }),
                },
            }),
        });
    }
}
