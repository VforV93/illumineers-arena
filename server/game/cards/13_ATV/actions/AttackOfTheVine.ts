import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your Floodborn characters gain <Resist> +2 and can challenge ready characters this turn. (Damage dealt to them is reduced by 2.)

export default class AttackOfTheVine extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '202_ATV',
            internalName: 'attack of the vine!',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your Floodborn characters gain Resist +2 and can challenge ready characters this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const floodborn = context.player.getPlayCharacters({ condition: (c) => c.hasSomeSubtype(Subtype.Floodborn) });
                return [
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: floodborn,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                    }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: floodborn,
                        effect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(),
                    }),
                ];
            }),
        });
    }
}
