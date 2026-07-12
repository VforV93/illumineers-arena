import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 4 {I} (You may pay 4 {I} to play this on top of one of your characters named Peter Pan or Tinker Bell.) \You Can Fly!\ Your characters gain <Evasive>. (Only characters with Evasive can challenge them.)

export default class PeterPanTinkerBellFastFriends extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '60_ATV',
            internalName: 'peter pan & tinker bell_fast friends',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[You Can Fly!] Your characters gain Evasive.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
