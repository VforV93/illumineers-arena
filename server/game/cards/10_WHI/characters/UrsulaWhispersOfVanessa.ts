import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';


export default class UrsulaWhispersOfVanessa extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '59_WHI',
            internalName: 'ursula_whisper of vanessa',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addConstantAbility({
            title: '[SLIPPERY SPELL] While there\'s a card under this character, she gets +1<LORE> and gains Evasive.',
            matchTarget: (card, context) => card.isCharacter() && card === context.source && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });

        registrar.addConstantAbility({
            title: '[SLIPPERY SPELL] While there\'s a card under this character, she gets +1<LORE> and gains Evasive.',
            matchTarget: (card, context) => card.isCharacter() && card === context.source && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
        });
    }
}