import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { KeywordName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class WeVeGotCompany extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '147_ARI',
            internalName: 'we\'ve got company!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Ready all your characters. They gain Reckless this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const characters = context.player.getPlayCharacters();
                return [
                    AbilityHelper.immediateEffects.ready(() => ({ target: characters })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        target: characters,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                    }))
                ];
            })
        });
    }
}
