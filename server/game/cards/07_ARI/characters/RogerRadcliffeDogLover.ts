import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class RogerRadcliffeDogLover extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '5_ARI',
            internalName: 'roger radcliffe_dog lover',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[THERE YOU GO] Whenever this character quests, you may remove up to 1 damage from each of your Puppy characters.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.heal((context) => {
                const puppyCharactersWithDamage = context.source.owner
                    .getPlayCharacters()
                    .filter((card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Puppy) && (card.damage ?? 0) > 0);
                return { target: puppyCharactersWithDamage, amount: 1 };
            })
        });
    }
}
