import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { ICharacterCard } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named John Silver.) Resist +2 (Damage dealt to this character is reduced by 2.) DON'T JUST SIT THERE! At the start of your turn, deal 1 damage to each opposing ready character.

export default class JohnSilverSternCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_AZS',
            internalName: 'john silver_stern captain',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DON\'T JUST SIT THERE!] At the start of your turn, deal 1 damage to each opposing ready character.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const readyOpposingCharacters = context.source.owner.opponent
                    .getPlayCharacters()
                    .filter((card) => card.isCharacter() && !(card as ICharacterCard).exerted);
                return readyOpposingCharacters.map((char) =>
                    AbilityHelper.immediateEffects.damage(() => ({ amount: 1, target: char }))
                );
            })
        });
    }
}
