import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MickeyMouseGiantMouse extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '199_JAF',
            internalName: 'mickey mouse_giant mouse',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[THE BIGGEST STAR EVER] When this character is banished, deal 5 damage to each opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => {
                return { amount: 5, target: context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }) };
            })
        });
    }
}
