import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, DamageCounterType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class EverybodysGotAWeakness extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '82_JAF',
            internalName: 'everybody\'s got a weakness',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Move 1 damage counter from each damaged character you have in play to chosen opposing character. Draw a card for each damage counter moved this way.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => context.player.getPlayCharacters().some((card) => card.isCharacter() && card.damage > 0),
                    onTrue: AbilityHelper.immediateEffects.sequential((context) => {
                        const damagedCharacters = context.player.getPlayCharacters().filter((card) => card.isCharacter() && card.damage > 0);

                        return [
                            AbilityHelper.immediateEffects.heal({
                                target: damagedCharacters,
                                amount: 1
                            }),
                            AbilityHelper.immediateEffects.damageCounter({
                                type: DamageCounterType.Move,
                                amount: damagedCharacters.length,
                                target: context.target
                            }),
                            AbilityHelper.immediateEffects.draw({
                                amount: damagedCharacters.length
                            })
                        ];
                    }),
                    onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                }))
            }
        });
    }
}
