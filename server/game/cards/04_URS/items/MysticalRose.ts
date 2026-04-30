import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: DISPEL THE ENTANGLEMENT Banish this item — Chosen character named Beast gets +2 this turn. If you have a character named Belle in play, move up to 3 damage counters from chosen character to chosen opposing character.
// flavor_text: Ink surrounded Belle's last hope to heal the Beast. With no other choice, she reached out for it...

export default class MysticalRose extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '64_URS',
            internalName: 'mystical rose',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[DISPEL THE ENTANGLEMENT] Banish this item — Chosen character named Beast gets +2 this turn. If you have a character named Belle in play, move up to 3 damage counters from chosen character to chosen opposing character.',
            cost: [AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasName('Beast'),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: 2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0,
                        }),
                    })),
                    AbilityHelper.immediateEffects.conditional((context) => ({
                        condition: () =>
                            context.player.hasCardInPlayWithTitle('Belle', CardType.Character),
                        onTrue: AbilityHelper.immediateEffects.moveDamage({
                            amountToDistribute: 3,
                            maxPerTarget: 3,
                            canChooseNoTargets: false,
                            controller: RelativePlayer.Opponent,
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction(),
                    })),
                ]),
            },
        });
    }
}
