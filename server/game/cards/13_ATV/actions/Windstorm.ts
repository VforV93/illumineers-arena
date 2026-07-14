import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { KeywordName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Deal 1 damage to each opposing character and location. Then, deal 2 damage to each opposing character with <Evasive> and each opposing location with <Evasive>.

export default class Windstorm extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '203_ATV',
            internalName: 'windstorm',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 1 damage to each opposing character and location. Then, deal 2 damage to each opposing character with Evasive and each opposing location with Evasive.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const opponent = context.player.opponent;
                const allTargets = [...opponent.getPlayCharacters(), ...opponent.getPlayLocations()];
                const evasiveTargets = allTargets.filter((c) => c.hasSomeKeyword(KeywordName.Evasive));
                return [
                    AbilityHelper.immediateEffects.damage({ amount: 1, target: allTargets }),
                    AbilityHelper.immediateEffects.damage({ amount: 2, target: evasiveTargets }),
                ];
            }),
        });
    }
}
